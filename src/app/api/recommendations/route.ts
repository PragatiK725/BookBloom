import { NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { BOOKS } from "@/lib/data";
import type { Book } from "@/lib/types";

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      recommendations: BOOKS.slice(0, 6),
      reason: "Popular and trending titles across BookBloom.",
    });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        recommendations: BOOKS.slice(0, 6),
        reason: "Trending and popular titles across BookBloom.",
      });
    }

    // 1. Fetch preferences
    const { data: pref } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    const genres: string[] = pref?.favorite_genres || [];
    const authors: string[] = pref?.favorite_authors || [];

    // 2. Fetch user's finished or in-progress books to exclude
    const { data: ubData } = await supabase
      .from("user_books")
      .select("book_id")
      .eq("user_id", user.id);

    const excludedIds = new Set((ubData || []).map((u: any) => u.book_id));

    // 3. Query books from Supabase
    const { data: booksData } = await supabase
      .from("books")
      .select("*")
      .limit(30);

    let candidates: Book[] = (booksData || []).map((b: any) => ({
      id: b.id,
      externalId: b.external_id,
      title: b.title,
      author: b.author,
      description: b.description || "",
      coverUrl: b.cover_url,
      isbn: b.isbn,
      genres: b.genres || [b.genre || "Fiction"],
      pageCount: b.page_count || 320,
      publishedDate: b.published_date || "2023",
      rating: b.rating ? Number(b.rating) : 4.5,
      moods: b.moods || [],
    }));

    if (candidates.length === 0) {
      candidates = BOOKS;
    }

    // Filter out already added books
    const available = candidates.filter((b) => !excludedIds.has(b.id));

    if (genres.length === 0 && authors.length === 0) {
      return NextResponse.json({
        recommendations: available.slice(0, 6),
        reason: "Trending and popular titles to kickstart your library.",
      });
    }

    // Score candidates based on real user taste
    const scored = available
      .map((b) => {
        let score = (b.rating || 4) * 2;
        if (genres.some((g) => b.genres?.includes(g))) score += 25;
        if (authors.some((a) => b.author?.toLowerCase().includes(a.toLowerCase()))) score += 35;
        return { book: b, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((s) => s.book);

    const topGenre = genres[0] || "Fiction";
    return NextResponse.json({
      recommendations: scored.length > 0 ? scored : available.slice(0, 6),
      reason: `Personalized for your love of ${topGenre} stories.`,
    });
  } catch (err) {
    console.error("Recommendations API error:", err);
    return NextResponse.json({
      recommendations: BOOKS.slice(0, 6),
      reason: "Popular and trending titles across BookBloom.",
    });
  }
}
