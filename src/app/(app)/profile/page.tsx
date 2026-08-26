"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Edit2,
  Smartphone,
  BookOpen,
  Heart,
  Library,
  Quote as QuoteIcon,
  Sparkles,
  Users,
  Target,
  Check,
  X,
  Download,
  AlertCircle,
  ChevronRight,
  LogOut,
  Bell,
  Camera,
  Loader2,
} from "lucide-react";
import { Container, SectionTitle, Card, Badge, Button } from "@/components/ui";
import { UserAvatar } from "@/components/user-avatar";
import { BOOKS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

const ALL_GENRES = [
  "Fiction",
  "Fantasy",
  "Mystery",
  "Romance",
  "Thriller",
  "Sci-Fi",
  "Biography",
  "Self-help",
  "Historical Fiction",
  "Horror",
  "Memoir",
  "Poetry",
  "Literary",
  "Young Adult",
  "Adventure",
  "Mythology",
];

const GOAL_OPTIONS = [
  { value: 12, label: "12 books/year", sub: "1 per month" },
  { value: 24, label: "24 books/year", sub: "2 per month" },
  { value: 50, label: "50 books/year", sub: "Almost a book a week" },
  { value: 100, label: "100 books/year", sub: "Reading champion" },
];

function calculateRealStreak(activityDates: string[]): number {
  if (!activityDates || activityDates.length === 0) return 0;

  const validDates = new Set(activityDates.map((d) => d.slice(0, 10)));
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let startDate: Date;
  if (validDates.has(todayStr)) {
    startDate = today;
  } else if (validDates.has(yesterdayStr)) {
    startDate = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  const current = new Date(startDate);
  while (true) {
    const dStr = current.toISOString().slice(0, 10);
    if (validDates.has(dStr)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, preferences, updateProfile, updatePreferences, signOut, isConfigured } = useAuth();
  const [reading, setReading] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [counts, setCounts] = useState({ quotes: 0, words: 0, booksRead: 0, pagesRead: 0 });
  const [streakDays, setStreakDays] = useState(0);
  const [kindleConnected, setKindleConnected] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [showEdit, setShowEdit] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showPrefModal, setShowPrefModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const name = (profile?.name && profile.name.trim() && profile.name !== profile.email)
    ? profile.name
    : (user?.user_metadata?.name || "Reader");
  const email = profile?.email || user?.email || "";
  const bio = profile?.bio || "";
  const avatarUrl = profile?.avatar_url;
  const favoriteGenres = preferences?.favorite_genres || [];
  const favoriteAuthors = preferences?.favorite_authors || [];
  const goal = preferences?.reading_goal || 24;

  useEffect(() => {
    async function loadUserData() {
      setLoading(true);
      if (!isConfigured || !user) {
        setReading([]);
        setCounts({ quotes: 0, words: 0, booksRead: 0, pagesRead: 0 });
        setStreakDays(0);
        setLoading(false);
        return;
      }

      try {
        const supabase = createClient();
        const [ubRes, quotesRes, wordsRes, clubsRes, actRes] = await Promise.all([
          supabase.from("user_books").select("*, books(*)").eq("user_id", user.id),
          supabase.from("quotes").select("id", { count: "exact" }).eq("user_id", user.id),
          supabase.from("learned_words").select("id", { count: "exact" }).eq("user_id", user.id),
          supabase.from("club_members").select("*, book_clubs(*)").eq("user_id", user.id),
          supabase.from("reading_activity").select("*").eq("user_id", user.id),
        ]);

        if (ubRes.data) {
          const readingList = ubRes.data
            .filter((ub) => ub.status === "reading")
            .map((ub) => ({
              id: ub.id,
              book: ub.books || BOOKS[0],
              progress: Math.min(100, Math.round(((ub.current_page || 0) / (ub.books?.page_count || 300)) * 100)),
            }));
          setReading(readingList);

          const finished = ubRes.data.filter((ub) => ub.status === "finished");
          const totalPages = ubRes.data.reduce(
            (sum, ub) => sum + (ub.status === "finished" ? (ub.books?.page_count || 300) : (ub.current_page || 0)),
            0
          );
          setCounts({
            quotes: quotesRes.count || 0,
            words: wordsRes.count || 0,
            booksRead: finished.length,
            pagesRead: totalPages,
          });
        }

        if (actRes.data) {
          const dates = actRes.data.map((a: any) => a.date);
          setStreakDays(calculateRealStreak(dates));
        }

        if (clubsRes.data) {
          setClubs(clubsRes.data.map((m) => m.book_clubs).filter(Boolean));
        }
      } catch (err) {
        console.warn("Profile load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadUserData();
  }, [isConfigured, user]);

  async function handleAvatarUpload(file: File) {
    if (!file) return;
    setUploadingAvatar(true);

    try {
      if (isConfigured && user) {
        const supabase = createClient();
        const fileExt = file.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `avatars/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, file, { upsert: true });

        if (!uploadError) {
          const { data: publicUrlData } = supabase.storage
            .from("avatars")
            .getPublicUrl(filePath);

          if (publicUrlData?.publicUrl) {
            await updateProfile({ avatar_url: publicUrlData.publicUrl });
            setUploadingAvatar(false);
            return;
          }
        }
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        await updateProfile({ avatar_url: base64 });
        setUploadingAvatar(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.warn("Avatar upload error:", e);
      setUploadingAvatar(false);
    }
  }

  async function simulateImport() {
    setImporting(true);
    setImportProgress(0);

    const interval = setInterval(() => {
      setImportProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setImporting(false);
          setKindleConnected(true);
          return 100;
        }
        return p + 20;
      });
    }, 300);

    try {
      await fetch("/api/kindle/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_sample" }),
      });
    } catch (e) {
      console.warn("Kindle import error:", e);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/login");
  }

  return (
    <Container className="py-6 lg:py-10">
      {/* Hidden file input for avatar upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleAvatarUpload(file);
        }}
        className="hidden"
      />

      {/* Profile header */}
      <Card className="mb-8 overflow-hidden p-0 shadow-bloom border-cream-200">
        <div className="relative h-36 sm:h-44 bg-gradient-to-br from-rose-200 via-rose-100 to-sage-200">
          <div className="absolute inset-0 bg-bloom-pattern opacity-50" />
        </div>

        <div className="relative px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="flex items-end justify-between -mt-14 sm:-mt-16 mb-4">
            <div className="group relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <UserAvatar
                name={name}
                avatarUrl={avatarUrl}
                size="xl"
                className="border-4 border-white shadow-bloom bg-white"
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                {uploadingAvatar ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowEdit(true)}
              className="rounded-xl border-cream-300 bg-white/80 backdrop-blur hover:bg-white shadow-soft"
            >
              <Edit2 className="h-4 w-4" /> Edit Profile
            </Button>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900">
              {name}
            </h1>
            {email && <p className="text-xs sm:text-sm text-ink-500">{email}</p>}
            {bio ? (
              <p className="mt-2 max-w-xl text-sm italic text-ink-600">
                &ldquo;{bio}&rdquo;
              </p>
            ) : (
              <p className="mt-2 text-xs text-ink-400">
                Click &ldquo;Edit Profile&rdquo; to add your bio.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Stats grid */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ProfileStat icon={<BookOpen className="h-4 w-4" />} label="Books read" value={counts.booksRead} />
        <ProfileStat icon={<Library className="h-4 w-4" />} label="Pages" value={counts.pagesRead.toLocaleString()} />
        <ProfileStat icon={<Target className="h-4 w-4" />} label="Goal" value={`${counts.booksRead}/${goal}`} />
        <ProfileStat icon={<Sparkles className="h-4 w-4" />} label="Streak" value={`${streakDays}d`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Favorite genres */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <SectionTitle
              icon={<Heart className="h-5 w-5 text-rose-500" />}
              title="Favorite Genres"
            />
            <button
              onClick={() => setShowPrefModal(true)}
              className="text-xs text-rose-500 hover:underline font-medium"
            >
              Edit
            </button>
          </div>
          {favoriteGenres.length === 0 ? (
            <p className="text-xs text-ink-400">No favorite genres selected yet. Click Edit to choose your favorites.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favoriteGenres.map((g) => (
                <Badge key={g} variant="rose">
                  {g}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        {/* Favorite authors */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <SectionTitle
              icon={<Sparkles className="h-5 w-5 text-sage-500" />}
              title="Favorite Authors"
            />
            <button
              onClick={() => setShowPrefModal(true)}
              className="text-xs text-rose-500 hover:underline font-medium"
            >
              Edit
            </button>
          </div>
          {favoriteAuthors.length === 0 ? (
            <p className="text-xs text-ink-400">No favorite authors added yet. Click Edit to add authors you love.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favoriteAuthors.map((a) => (
                <Badge key={a} variant="sage">
                  {a}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        {/* Currently reading */}
        <Card>
          <SectionTitle
            icon={<BookOpen className="h-5 w-5 text-amber-500" />}
            title="Currently Reading"
          />
          {reading.length === 0 ? (
            <p className="text-xs text-ink-400">No books currently in progress</p>
          ) : (
            <div className="space-y-3">
              {reading.map((ub) => (
                <div key={ub.id} className="flex items-center gap-3">
                  {ub.book?.coverUrl && (
                    <img
                      src={ub.book.coverUrl}
                      alt=""
                      className="h-12 w-9 rounded object-cover"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold text-ink-900">
                      {ub.book?.title}
                    </p>
                    <p className="text-xs text-ink-500">{ub.book?.author}</p>
                  </div>
                  <span className="text-sm font-semibold text-rose-500">
                    {ub.progress}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Book clubs */}
        <Card>
          <SectionTitle
            icon={<Users className="h-5 w-5 text-rose-500" />}
            title="Book Clubs"
          />
          {clubs.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-ink-400">Explore clubs on the Book Clubs page to join discussions.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {clubs.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-xl border border-cream-200 bg-cream-50/80 p-2"
                >
                  <img
                    src={c.cover_url || "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80"}
                    alt=""
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold text-ink-900">
                      {c.name}
                    </p>
                    <p className="text-xs text-ink-500">
                      {c.tags?.[0] || "Book Club"}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-ink-400" />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Words & Quotes summary */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<QuoteIcon className="h-5 w-5 text-rose-500" />}
            title="Your Collection"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SmallStat
              icon={<QuoteIcon className="h-4 w-4" />}
              value={counts.quotes}
              label="Saved quotes"
            />
            <SmallStat
              icon={<Sparkles className="h-4 w-4" />}
              value={counts.words}
              label="Words learned"
            />
            <SmallStat
              icon={<Heart className="h-4 w-4" />}
              value={counts.booksRead}
              label="Completed"
            />
            <SmallStat
              icon={<BookOpen className="h-4 w-4" />}
              value={reading.length}
              label="In progress"
            />
          </div>
        </Card>

        {/* Kindle Connect */}
        <Card className="lg:col-span-2 bg-gradient-to-br from-sage-50 to-cream-50">
          <SectionTitle
            icon={<Smartphone className="h-5 w-5 text-sage-500" />}
            title="Connect your Kindle"
            subtitle="Bring your reading history into BookBloom"
          />
          {kindleConnected ? (
            <div className="flex items-center justify-between rounded-2xl border border-sage-200 bg-white/80 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-sage-600">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink-900">Kindle connected</p>
                  <p className="text-xs text-ink-500">
                    Your sample Kindle library is synced.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => setKindleConnected(false)}
              >
                Disconnect
              </Button>
            </div>
          ) : importing ? (
            <div className="rounded-2xl border border-sage-200 bg-white/80 p-6 text-center">
              <Download className="mx-auto mb-3 h-8 w-8 animate-bounce text-sage-500" />
              <p className="font-semibold text-ink-900">
                Importing your Kindle library...
              </p>
              <p className="text-xs text-ink-500">
                This is a demo integration — bringing in your sample titles.
              </p>
              <div className="mx-auto mt-4 h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sage-300 to-sage-500 transition-all"
                  style={{ width: `${importProgress}%` }}
                />
              </div>
              <p className="mt-2 text-xs font-semibold text-sage-600">
                {importProgress}%
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-sage-200 bg-white/80 p-5">
              <div className="mb-3 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <div>
                  <strong>Demo mode:</strong> A real Kindle sync requires Amazon&apos;s
                  official partnership. For this MVP, we&apos;ll import a sample
                  library to show how it works.
                </div>
              </div>
              <Button
                variant="secondary"
                onClick={simulateImport}
                className="w-full"
              >
                <Download className="h-4 w-4" /> Import sample Kindle library
              </Button>
            </div>
          )}
        </Card>

        {/* Settings */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<Settings className="h-5 w-5 text-ink-500" />}
            title="Settings"
          />
          <div className="divide-y divide-cream-200">
            <SettingsRow
              icon={<Target className="h-4 w-4" />}
              title="Reading Goals"
              value={`${goal} books/year`}
              onClick={() => setShowGoalModal(true)}
            />
            <SettingsRow
              icon={<Heart className="h-4 w-4" />}
              title="Reading Preferences"
              value={`${favoriteGenres.length} genres`}
              onClick={() => setShowPrefModal(true)}
            />
            <SettingsRow
              icon={<Bell className="h-4 w-4" />}
              title="Notifications"
              value="On"
            />
            <SettingsRow
              icon={<LogOut className="h-4 w-4" />}
              title="Sign out"
              danger
              onClick={handleSignOut}
            />
          </div>
        </Card>
      </div>

      {showEdit && (
        <EditProfileModal
          initialName={name}
          initialBio={bio}
          initialAvatarUrl={avatarUrl}
          onClose={() => setShowEdit(false)}
          onSave={async (newName, newBio, newAvatar) => {
            await updateProfile({ name: newName, bio: newBio, avatar_url: newAvatar });
            setShowEdit(false);
          }}
        />
      )}

      {showGoalModal && (
        <EditGoalModal
          initialGoal={goal}
          onClose={() => setShowGoalModal(false)}
          onSave={async (newGoal) => {
            await updatePreferences({ reading_goal: newGoal });
            setShowGoalModal(false);
          }}
        />
      )}

      {showPrefModal && (
        <EditPreferencesModal
          initialGenres={favoriteGenres}
          initialAuthors={favoriteAuthors}
          onClose={() => setShowPrefModal(false)}
          onSave={async (newGenres, newAuthors) => {
            await updatePreferences({ favorite_genres: newGenres, favorite_authors: newAuthors });
            setShowPrefModal(false);
          }}
        />
      )}
    </Container>
  );
}

function ProfileStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="p-4 text-center">
      <div className="mx-auto mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-500">
        {icon}
      </div>
      <p className="font-display text-xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </Card>
  );
}

function SmallStat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-cream-200 bg-cream-50/60 p-3 text-center">
      <div className="mx-auto mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-rose-500">
        {icon}
      </div>
      <p className="font-display text-lg font-bold text-ink-900">{value}</p>
      <p className="text-[10px] text-ink-500">{label}</p>
    </div>
  );
}

function SettingsRow({
  icon,
  title,
  value,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  value?: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between py-3 text-left transition hover:opacity-80",
        danger && "text-rose-500"
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-ink-500">{icon}</span>
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="flex items-center gap-2 text-sm text-ink-500">
        {value && <span>{value}</span>}
        <ChevronRight className="h-4 w-4" />
      </div>
    </button>
  );
}

function EditProfileModal({
  initialName,
  initialBio,
  initialAvatarUrl,
  onClose,
  onSave,
}: {
  initialName: string;
  initialBio: string;
  initialAvatarUrl?: string;
  onClose: () => void;
  onSave: (name: string, bio: string, avatarUrl?: string) => Promise<void>;
}) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl || "");
  const [saving, setSaving] = useState(false);
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  async function handleImageFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    if (!name.trim()) return;
    setSaving(true);
    await onSave(name.trim(), bio.trim(), avatarUrl || undefined);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm">
      <input
        type="file"
        ref={modalFileInputRef}
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageFile(file);
        }}
        className="hidden"
      />
      <Card className="w-full max-w-md bg-white p-6 shadow-bloom">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-ink-900">
            Edit Profile
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-500 hover:bg-cream-200/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <UserAvatar name={name} avatarUrl={avatarUrl} size="lg" />
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => modalFileInputRef.current?.click()}
                className="text-xs"
              >
                <Camera className="h-3.5 w-3.5" /> Upload picture
              </Button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl("")}
                  className="mt-1 block text-[11px] text-rose-500 hover:underline"
                >
                  Remove picture (use initial)
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-700">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink-700">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other readers what you love to read..."
              className="h-20 w-full rounded-xl border border-cream-200 bg-white/70 p-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save
          </Button>
        </div>
      </Card>
    </div>
  );
}

function EditGoalModal({
  initialGoal,
  onClose,
  onSave,
}: {
  initialGoal: number;
  onClose: () => void;
  onSave: (goal: number) => Promise<void>;
}) {
  const [selectedGoal, setSelectedGoal] = useState(initialGoal);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(selectedGoal);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-md bg-white p-6 shadow-bloom">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-ink-900">
            Reading Goal
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-500 hover:bg-cream-200/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-xs text-ink-500">
          How many books do you aim to read this year?
        </p>
        <div className="space-y-2.5">
          {GOAL_OPTIONS.map((g) => {
            const selected = selectedGoal === g.value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => setSelectedGoal(g.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all",
                  selected
                    ? "border-rose-400 bg-rose-50 shadow-soft"
                    : "border-cream-300 bg-white/70 hover:border-rose-200"
                )}
              >
                <div>
                  <p className="font-display text-base font-semibold text-ink-900">
                    {g.label}
                  </p>
                  <p className="text-xs text-ink-500">{g.sub}</p>
                </div>
                {selected && (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-400">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save Goal
          </Button>
        </div>
      </Card>
    </div>
  );
}

function EditPreferencesModal({
  initialGenres,
  initialAuthors,
  onClose,
  onSave,
}: {
  initialGenres: string[];
  initialAuthors: string[];
  onClose: () => void;
  onSave: (genres: string[], authors: string[]) => Promise<void>;
}) {
  const [genres, setGenres] = useState<string[]>(initialGenres);
  const [authors, setAuthors] = useState<string[]>(initialAuthors);
  const [authorInput, setAuthorInput] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(genres, authors);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-lg bg-white p-6 shadow-bloom max-h-[90vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-ink-900">
            Reading Preferences
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-500 hover:bg-cream-200/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-600">
              Favorite Genres ({genres.length})
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 max-h-48 overflow-y-auto p-1">
              {ALL_GENRES.map((g) => {
                const selected = genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      setGenres(
                        selected ? genres.filter((x) => x !== g) : [...genres, g]
                      )
                    }
                    className={cn(
                      "rounded-xl border p-2.5 text-left text-xs font-medium transition-all",
                      selected
                        ? "border-rose-400 bg-rose-100 text-rose-700 font-semibold"
                        : "border-cream-300 bg-white/70 text-ink-700 hover:border-rose-200"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{g}</span>
                      {selected && <Check className="h-3 w-3 text-rose-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-600">
              Favorite Authors ({authors.length})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={authorInput}
                onChange={(e) => setAuthorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && authorInput.trim()) {
                    e.preventDefault();
                    if (!authors.includes(authorInput.trim())) {
                      setAuthors([...authors, authorInput.trim()]);
                    }
                    setAuthorInput("");
                  }
                }}
                className="h-10 flex-1 rounded-xl border border-cream-300 bg-white/70 px-3 text-xs outline-none focus:border-rose-400"
                placeholder="Type an author name and press Enter..."
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  if (authorInput.trim() && !authors.includes(authorInput.trim())) {
                    setAuthors([...authors, authorInput.trim()]);
                    setAuthorInput("");
                  }
                }}
              >
                Add
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {authors.map((a) => (
                <span
                  key={a}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs text-rose-700"
                >
                  {a}
                  <button
                    type="button"
                    onClick={() => setAuthors(authors.filter((x) => x !== a))}
                    className="text-rose-400 hover:text-rose-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save Preferences
          </Button>
        </div>
      </Card>
    </div>
  );
}
