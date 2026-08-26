import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const bookId = searchParams.get("bookId");

  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ notes: [] });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ notes: [] });
    }

    let query = supabase
      .from("notes")
      .select("*, books(*)")
      .eq("user_id", user.id);

    if (bookId) {
      query = query.eq("book_id", bookId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;

    const formatted = (data || []).map((n: any) => ({
      id: n.id,
      bookId: n.book_id,
      content: n.content,
      category: n.category,
      pageNumber: n.page_number,
      isShared: Boolean(n.is_shared),
      createdAt: n.created_at,
      book: n.books ? {
        id: n.books.id,
        title: n.books.title,
        author: n.books.author,
        coverUrl: n.books.cover_url,
      } : undefined,
    }));

    return NextResponse.json({ notes: formatted });
  } catch (err) {
    console.error("GET /api/notes error:", err);
    return NextResponse.json({ notes: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookId, content, category, pageNumber, isShared } = body;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    if (!isServerSupabaseConfigured()) {
      return NextResponse.json({
        note: {
          id: `n-${Date.now()}`,
          bookId,
          content: content.trim(),
          category: category || "Personal Thought",
          pageNumber: pageNumber ? parseInt(pageNumber) : undefined,
          isShared: Boolean(isShared),
          createdAt: new Date().toISOString(),
        },
        success: true,
      });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("notes")
      .insert({
        user_id: user.id,
        book_id: bookId || null,
        content: content.trim(),
        category: category || "Personal Thought",
        page_number: pageNumber ? parseInt(pageNumber) : null,
        is_shared: Boolean(isShared),
      })
      .select("*, books(*)")
      .single();

    if (error) throw error;

    return NextResponse.json({
      note: {
        id: data.id,
        bookId: data.book_id,
        content: data.content,
        category: data.category,
        pageNumber: data.page_number,
        isShared: Boolean(data.is_shared),
        createdAt: data.created_at,
        book: data.books,
      },
      success: true,
    });
  } catch (err: any) {
    console.error("POST /api/notes error:", err);
    return NextResponse.json({ error: err.message || "Failed to create note" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    if (isServerSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

      const { error } = await supabase.from("notes").delete().eq("id", id).eq("user_id", user.id);
      if (error) throw error;
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete note" }, { status: 500 });
  }
}
