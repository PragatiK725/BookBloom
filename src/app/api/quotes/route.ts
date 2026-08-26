import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const bookId = searchParams.get("bookId");

  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ quotes: [] });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ quotes: [] });
    }

    let query = supabase
      .from("quotes")
      .select("*, books(*)")
      .eq("user_id", user.id);

    if (bookId) {
      query = query.eq("book_id", bookId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;

    const formatted = (data || []).map((q: any) => ({
      id: q.id,
      bookId: q.book_id,
      text: q.quote,
      theme: q.theme,
      pageNumber: q.page_number,
      isShared: Boolean(q.is_shared),
      createdAt: q.created_at,
      book: q.books ? {
        id: q.books.id,
        title: q.books.title,
        author: q.books.author,
        coverUrl: q.books.cover_url,
      } : undefined,
    }));

    return NextResponse.json({ quotes: formatted });
  } catch (err) {
    console.error("GET /api/quotes error:", err);
    return NextResponse.json({ quotes: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookId, text, theme, pageNumber, isShared } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Quote text is required" }, { status: 400 });
    }

    if (!isServerSupabaseConfigured()) {
      return NextResponse.json({
        quote: {
          id: `q-${Date.now()}`,
          bookId,
          text: text.trim(),
          theme: theme || "Wisdom",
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
      .from("quotes")
      .insert({
        user_id: user.id,
        book_id: bookId || null,
        quote: text.trim(),
        theme: theme || "Wisdom",
        page_number: pageNumber ? parseInt(pageNumber) : null,
        is_shared: Boolean(isShared),
      })
      .select("*, books(*)")
      .single();

    if (error) throw error;

    return NextResponse.json({
      quote: {
        id: data.id,
        bookId: data.book_id,
        text: data.quote,
        theme: data.theme,
        pageNumber: data.page_number,
        isShared: Boolean(data.is_shared),
        createdAt: data.created_at,
        book: data.books,
      },
      success: true,
    });
  } catch (err: any) {
    console.error("POST /api/quotes error:", err);
    return NextResponse.json({ error: err.message || "Failed to create quote" }, { status: 500 });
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

      const { error } = await supabase.from("quotes").delete().eq("id", id).eq("user_id", user.id);
      if (error) throw error;
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete quote" }, { status: 500 });
  }
}
