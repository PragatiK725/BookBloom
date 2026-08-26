"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatar_url: string;
  bio: string;
  created_at?: string;
  updated_at?: string;
};

export type UserPreferences = {
  id?: string;
  user_id: string;
  favorite_genres: string[];
  favorite_authors: string[];
  reading_goal: number;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
};

type AuthContextType = {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password?: string) => Promise<{ error: Error | null; user?: SupabaseUser | null; onboardingCompleted?: boolean }>;
  signUp: (name: string, email: string, password?: string) => Promise<{ error: Error | null; user?: SupabaseUser | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: Error | null }>;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
};

const DEFAULT_PROFILE: UserProfile = {
  id: "",
  name: "Reader",
  email: "",
  avatar_url: "",
  bio: "",
};

const DEFAULT_PREFERENCES: UserPreferences = {
  user_id: "",
  favorite_genres: [],
  favorite_authors: [],
  reading_goal: 24,
  onboarding_completed: false,
};

// Persistent local storage store helper for offline/demo reliability
const LOCAL_STORAGE_KEY_PREFIX = "bookbloom_user_data_";
const ACTIVE_USER_EMAIL_KEY = "bookbloom_active_user_email";

function getLocalAccountData(email: string) {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${email.toLowerCase().trim()}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalAccountData(email: string, data: any) {
  if (typeof window === "undefined") return;
  try {
    const key = `${LOCAL_STORAGE_KEY_PREFIX}${email.toLowerCase().trim()}`;
    const existing = getLocalAccountData(email) || {};
    localStorage.setItem(key, JSON.stringify({ ...existing, ...data }));
  } catch (e) {
    console.warn("Could not save to localStorage:", e);
  }
}

function generateDeterministicUserId(email: string): string {
  let hash = 0;
  const clean = email.toLowerCase().trim();
  for (let i = 0; i < clean.length; i++) {
    hash = (hash << 5) - hash + clean.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, "0");
  return `00000000-0000-4000-a000-${hex.repeat(2).slice(0, 12)}`;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: DEFAULT_PROFILE,
  preferences: DEFAULT_PREFERENCES,
  loading: true,
  isConfigured: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  updateProfile: async () => ({ error: null }),
  updatePreferences: async () => ({ error: null }),
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(DEFAULT_PROFILE);
  const [preferences, setPreferences] = useState<UserPreferences | null>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();

  const fetchUserData = useCallback(async (userId: string, userEmail?: string, userName?: string) => {
    if (!configured) {
      if (userEmail) {
        const local = getLocalAccountData(userEmail);
        if (local) {
          if (local.profile) setProfile(local.profile);
          if (local.preferences) setPreferences(local.preferences);
        }
      }
      setLoading(false);
      return;
    }

    try {
      // 1. Fetch Profile from Supabase
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      const resolvedName =
        (profileData?.name && profileData.name.trim() && profileData.name !== profileData.email ? profileData.name : null) ||
        (userName && userName.trim() ? userName.trim() : null) ||
        "Reader";

      if (profileData) {
        setProfile({
          ...profileData,
          name: resolvedName,
        });
      } else {
        const newProfile: UserProfile = {
          id: userId,
          name: resolvedName,
          email: userEmail || "",
          avatar_url: "",
          bio: "",
        };
        await supabase.from("profiles").upsert(newProfile, { onConflict: "id" });
        setProfile(newProfile);
      }

      // 2. Fetch Preferences from Supabase (Source of Truth)
      const { data: prefData } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (prefData) {
        setPreferences({
          id: prefData.id,
          user_id: prefData.user_id,
          favorite_genres: prefData.favorite_genres || [],
          favorite_authors: prefData.favorite_authors || [],
          reading_goal: Number(prefData.reading_goal) || 24,
          onboarding_completed: Boolean(prefData.onboarding_completed),
          created_at: prefData.created_at,
          updated_at: prefData.updated_at,
        });
      } else {
        const newPref: UserPreferences = {
          user_id: userId,
          favorite_genres: [],
          favorite_authors: [],
          reading_goal: 24,
          onboarding_completed: false,
        };
        await supabase.from("user_preferences").upsert(newPref, { onConflict: "user_id" });
        setPreferences(newPref);
      }
    } catch (err) {
      console.warn("Could not load Supabase user profile:", err);
    } finally {
      setLoading(false);
    }
  }, [configured, supabase]);

  useEffect(() => {
    if (!configured) {
      // Check active local user email
      if (typeof window !== "undefined") {
        const activeEmail = localStorage.getItem(ACTIVE_USER_EMAIL_KEY);
        if (activeEmail) {
          const local = getLocalAccountData(activeEmail);
          if (local?.user) {
            setUser(local.user);
            setProfile(local.profile || DEFAULT_PROFILE);
            setPreferences(local.preferences || DEFAULT_PREFERENCES);
          }
        }
      }
      setLoading(false);
      return;
    }

    // Check active Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchUserData(session.user.id, session.user.email, session.user.user_metadata?.name);
      } else {
        setUser(null);
        setProfile(DEFAULT_PROFILE);
        setPreferences(DEFAULT_PREFERENCES);
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          fetchUserData(session.user.id, session.user.email, session.user.user_metadata?.name);
        } else {
          setUser(null);
          setProfile(DEFAULT_PROFILE);
          setPreferences(DEFAULT_PREFERENCES);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [configured, fetchUserData, supabase]);

  const signIn = async (email: string, password = "password123") => {
    const cleanEmail = email.trim().toLowerCase();

    if (!configured) {
      const existing = getLocalAccountData(cleanEmail);
      const targetUserId = existing?.user?.id || generateDeterministicUserId(cleanEmail);
      const targetName = existing?.profile?.name || existing?.user?.user_metadata?.name || "Reader";

      const restoredUser = {
        id: targetUserId,
        email: cleanEmail,
        app_metadata: {},
        user_metadata: { name: targetName },
        aud: "authenticated",
        created_at: existing?.user?.created_at || new Date().toISOString(),
      } as SupabaseUser;

      const restoredProfile: UserProfile = existing?.profile || {
        id: targetUserId,
        name: targetName,
        email: cleanEmail,
        avatar_url: "",
        bio: "",
      };

      const restoredPreferences: UserPreferences = existing?.preferences || {
        user_id: targetUserId,
        favorite_genres: [],
        favorite_authors: [],
        reading_goal: 24,
        onboarding_completed: false,
      };

      saveLocalAccountData(cleanEmail, {
        user: restoredUser,
        profile: restoredProfile,
        preferences: restoredPreferences,
      });

      if (typeof window !== "undefined") {
        localStorage.setItem(ACTIVE_USER_EMAIL_KEY, cleanEmail);
      }

      setUser(restoredUser);
      setProfile(restoredProfile);
      setPreferences(restoredPreferences);

      return {
        error: null,
        user: restoredUser,
        onboardingCompleted: Boolean(restoredPreferences.onboarding_completed),
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw error;
      if (data.user) {
        setUser(data.user);
        await fetchUserData(data.user.id, data.user.email, data.user.user_metadata?.name);

        // Check if onboarding is completed
        const { data: prefData } = await supabase
          .from("user_preferences")
          .select("onboarding_completed")
          .eq("user_id", data.user.id)
          .maybeSingle();

        const onboardingCompleted = Boolean(prefData?.onboarding_completed);
        return { error: null, user: data.user, onboardingCompleted };
      }
      return { error: null, user: data.user, onboardingCompleted: false };
    } catch (err: any) {
      return { error: err, user: null };
    }
  };

  const signUp = async (name: string, email: string, password = "password123") => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || "Reader";

    if (!configured) {
      const targetUserId = generateDeterministicUserId(cleanEmail);
      const newUser = {
        id: targetUserId,
        email: cleanEmail,
        app_metadata: {},
        user_metadata: { name: cleanName },
        aud: "authenticated",
        created_at: new Date().toISOString(),
      } as SupabaseUser;

      const newProfile: UserProfile = {
        id: targetUserId,
        name: cleanName,
        email: cleanEmail,
        avatar_url: "",
        bio: "",
      };

      const newPref: UserPreferences = {
        user_id: targetUserId,
        favorite_genres: [],
        favorite_authors: [],
        reading_goal: 24,
        onboarding_completed: false,
      };

      saveLocalAccountData(cleanEmail, {
        user: newUser,
        profile: newProfile,
        preferences: newPref,
      });

      if (typeof window !== "undefined") {
        localStorage.setItem(ACTIVE_USER_EMAIL_KEY, cleanEmail);
      }

      setUser(newUser);
      setProfile(newProfile);
      setPreferences(newPref);

      return { error: null, user: newUser };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { name: cleanName },
        },
      });
      if (error) throw error;
      if (data.user) {
        setUser(data.user);
        const newProfile: UserProfile = {
          id: data.user.id,
          name: cleanName,
          email: cleanEmail,
          avatar_url: "",
          bio: "",
        };
        await supabase.from("profiles").upsert(newProfile, { onConflict: "id" });
        setProfile(newProfile);

        const newPref: UserPreferences = {
          user_id: data.user.id,
          favorite_genres: [],
          favorite_authors: [],
          reading_goal: 24,
          onboarding_completed: false,
        };
        await supabase.from("user_preferences").upsert(newPref, { onConflict: "user_id" });
        setPreferences(newPref);
      }
      return { error: null, user: data.user };
    } catch (err: any) {
      return { error: err, user: null };
    }
  };

  const signOut = async () => {
    if (configured) {
      await supabase.auth.signOut();
    } else {
      if (typeof window !== "undefined") {
        localStorage.removeItem(ACTIVE_USER_EMAIL_KEY);
      }
    }
    setUser(null);
    setProfile(DEFAULT_PROFILE);
    setPreferences(DEFAULT_PREFERENCES);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates } as UserProfile;
    setProfile(updated);

    if (user?.email) {
      saveLocalAccountData(user.email, { profile: updated });
    }

    if (configured) {
      try {
        const { data: { user: activeUser } } = await supabase.auth.getUser();
        const targetUserId = activeUser?.id || user?.id;
        if (!targetUserId) return { error: new Error("User not authenticated") };

        const { error } = await supabase
          .from("profiles")
          .upsert({
            id: targetUserId,
            ...updates,
            updated_at: new Date().toISOString(),
          }, { onConflict: "id" });
        return { error };
      } catch (err: any) {
        return { error: err };
      }
    }
    return { error: null };
  };

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    const updated = { ...preferences, ...updates } as UserPreferences;
    setPreferences(updated);

    if (user?.email) {
      saveLocalAccountData(user.email, { preferences: updated });
    }

    if (configured) {
      try {
        const { data: { user: activeUser } } = await supabase.auth.getUser();
        const targetUserId = activeUser?.id || user?.id;
        if (!targetUserId) return { error: new Error("User not authenticated") };

        const { error } = await supabase
          .from("user_preferences")
          .upsert({
            user_id: targetUserId,
            ...updates,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });

        if (!error) {
          // Re-fetch preferences to ensure strict consistency
          const { data: freshPref } = await supabase
            .from("user_preferences")
            .select("*")
            .eq("user_id", targetUserId)
            .maybeSingle();

          if (freshPref) {
            setPreferences({
              id: freshPref.id,
              user_id: freshPref.user_id,
              favorite_genres: freshPref.favorite_genres || [],
              favorite_authors: freshPref.favorite_authors || [],
              reading_goal: Number(freshPref.reading_goal) || 24,
              onboarding_completed: Boolean(freshPref.onboarding_completed),
            });
          }
        }
        return { error };
      } catch (err: any) {
        return { error: err };
      }
    }
    return { error: null };
  };

  const refreshProfile = async () => {
    if (configured) {
      const { data: { user: activeUser } } = await supabase.auth.getUser();
      if (activeUser) {
        await fetchUserData(activeUser.id, activeUser.email, activeUser.user_metadata?.name);
      }
    } else if (user?.email) {
      const local = getLocalAccountData(user.email);
      if (local) {
        if (local.profile) setProfile(local.profile);
        if (local.preferences) setPreferences(local.preferences);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        preferences,
        loading,
        isConfigured: configured,
        signIn,
        signUp,
        signOut,
        updateProfile,
        updatePreferences,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
