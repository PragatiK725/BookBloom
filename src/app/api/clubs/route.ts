import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { CLUBS, BOOKS } from "@/lib/data";

export async function GET(req: NextRequest) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ clubs: CLUBS });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("book_clubs")
      .select("*, books(*), club_members(user_id)");

    if (error) throw error;

    const clubs = (data || []).map((c: any) => {
      const isMember = user ? (c.club_members || []).some((m: any) => m.user_id === user.id) : false;
      const currentBook = c.books ? {
        id: c.books.id,
        title: c.books.title,
        author: c.books.author,
        coverUrl: c.books.cover_url,
      } : BOOKS[0];

      return {
        id: c.id,
        name: c.name,
        description: c.description,
        coverUrl: c.cover_url,
        currentBookId: c.current_book_id,
        currentBook,
        memberCount: (c.club_members?.length || 0) + (c.member_count || 12),
        isPrivate: Boolean(c.is_private),
        isMember,
        nextMeeting: c.next_meeting,
        tags: c.tags || [],
      };
    });

    return NextResponse.json({ clubs });
  } catch (err) {
    console.error("GET /api/clubs error:", err);
    return NextResponse.json({ clubs: CLUBS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, clubId, name, description, currentBookId, tags, isPrivate, nextMeeting, coverUrl } = body;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (action === "join" || action === "leave") {
      if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      if (action === "join") {
        await supabase.from("club_members").upsert({ club_id: clubId, user_id: user.id });
      } else {
        await supabase.from("club_members").delete().eq("club_id", clubId).eq("user_id", user.id);
      }
      return NextResponse.json({ success: true, action });
    }

    // Create new club
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Club name is required" }, { status: 400 });
    }

    if (user && isServerSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("book_clubs")
        .insert({
          name: name.trim(),
          description,
          current_book_id: currentBookId || null,
          tags: tags || ["Fiction"],
          is_private: Boolean(isPrivate),
          next_meeting: nextMeeting || null,
          cover_url: coverUrl || "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80",
          created_by: user.id,
        })
        .select("*, books(*)")
        .single();

      if (error) throw error;

      // Add creator as member & admin
      await supabase.from("club_members").insert({ club_id: data.id, user_id: user.id, role: "admin" });

      return NextResponse.json({ club: data, success: true });
    }

    return NextResponse.json({
      club: {
        id: `c-${Date.now()}`,
        name,
        description,
        currentBookId,
        memberCount: 1,
        isMember: true,
        tags: tags || ["Fiction"],
        coverUrl: coverUrl || "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80",
      },
      success: true,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to manage club" }, { status: 500 });
  }
}
