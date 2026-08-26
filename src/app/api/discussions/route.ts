import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { DISCUSSIONS } from "@/lib/data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const clubId = searchParams.get("clubId");
  const bookId = searchParams.get("bookId");

  if (!isServerSupabaseConfigured()) {
    let list = DISCUSSIONS;
    if (clubId) list = list.filter((d) => d.clubId === clubId);
    if (bookId) list = list.filter((d) => d.bookId === bookId);
    return NextResponse.json({ discussions: list });
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from("discussions")
      .select("*, profiles(*), books(*), discussion_replies(*, profiles(*))");

    if (clubId) query = query.eq("club_id", clubId);
    if (bookId) query = query.eq("book_id", bookId);

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;

    const discussions = (data || []).map((d: any) => ({
      id: d.id,
      clubId: d.club_id,
      bookId: d.book_id,
      userId: d.user_id,
      author: d.profiles?.name || "Reader",
      avatarUrl: d.profiles?.avatar_url || null,
      title: d.title,
      content: d.content,
      isSpoiler: Boolean(d.is_spoiler),
      likes: d.likes || 0,
      createdAt: d.created_at,
      replies: (d.discussion_replies || []).map((r: any) => ({
        id: r.id,
        discussionId: r.discussion_id,
        userId: r.user_id,
        author: r.profiles?.name || "Reader",
        avatarUrl: r.profiles?.avatar_url || null,
        content: r.content,
        likes: r.likes || 0,
        createdAt: r.created_at,
      })),
      book: d.books,
    }));

    return NextResponse.json({ discussions });
  } catch (err) {
    console.error("GET /api/discussions error:", err);
    return NextResponse.json({ discussions: DISCUSSIONS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, discussionId, clubId, bookId, title, content, isSpoiler } = body;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (type === "reply") {
      if (!content || !content.trim()) {
        return NextResponse.json({ error: "Content required" }, { status: 400 });
      }

      if (isServerSupabaseConfigured() && user) {
        const { data, error } = await supabase
          .from("discussion_replies")
          .insert({
            discussion_id: discussionId,
            user_id: user.id,
            content: content.trim(),
          })
          .select("*, profiles(*)")
          .single();

        if (error) throw error;

        return NextResponse.json({
          reply: {
            id: data.id,
            discussionId: data.discussion_id,
            userId: data.user_id,
            author: data.profiles?.name || user.email?.split("@")[0] || "You",
            avatarUrl: data.profiles?.avatar_url || null,
            content: data.content,
            likes: 0,
            createdAt: data.created_at,
          },
          success: true,
        });
      }

      const mockReply = {
        id: `r-${Date.now()}`,
        discussionId,
        userId: "guest",
        author: "Reader",
        avatarUrl: null,
        content,
        likes: 0,
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json({ reply: mockReply, success: true });
    }

    // Create discussion
    if (!title || !content) {
      return NextResponse.json({ error: "Title and content required" }, { status: 400 });
    }

    if (isServerSupabaseConfigured() && user) {
      const { data, error } = await supabase
        .from("discussions")
        .insert({
          club_id: clubId || null,
          book_id: bookId || null,
          user_id: user.id,
          title: title.trim(),
          content: content.trim(),
          is_spoiler: Boolean(isSpoiler),
        })
        .select("*, profiles(*)")
        .single();

      if (error) throw error;

      return NextResponse.json({
        discussion: {
          id: data.id,
          clubId: data.club_id,
          bookId: data.book_id,
          userId: data.user_id,
          author: data.profiles?.name || user.email?.split("@")[0] || "You",
          avatarUrl: data.profiles?.avatar_url || null,
          title: data.title,
          content: data.content,
          isSpoiler: Boolean(data.is_spoiler),
          likes: 0,
          createdAt: data.created_at,
          replies: [],
        },
        success: true,
      });
    }

    const mockDiscussion = {
      id: `d-${Date.now()}`,
      clubId,
      bookId,
      userId: "guest",
      author: "Reader",
      avatarUrl: null,
      title,
      content,
      isSpoiler: Boolean(isSpoiler),
      likes: 0,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    return NextResponse.json({ discussion: mockDiscussion, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create discussion" }, { status: 500 });
  }
}
