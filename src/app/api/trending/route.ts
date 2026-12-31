import { NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { getTrendingBooks, BOOKS } from "@/lib/data";

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ trending: getTrendingBooks() });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("trending_books")
      .select("*, books(*)")
      .order("trend_score", { ascending: false });

    if (error) throw error;

    if (data && data.length > 0) {
      const trending = data.map((t: any) => {
        const staticMatch = BOOKS.find(
          (b) =>
            b.id === t.books?.id ||
            b.externalId === t.books?.external_id ||
            (t.books?.title && b.title.toLowerCase().trim() === t.books.title.toLowerCase().trim())
        );
        return {
          book: {
            id: t.books?.id || t.book_id,
            externalId: t.books?.external_id,
            title: t.books?.title || staticMatch?.title || "Trending Book",
            author: t.books?.author || staticMatch?.author || "Author",
            description: t.books?.description || staticMatch?.description || "",
            coverUrl:
              staticMatch?.coverUrl ||
              t.books?.cover_url ||
              "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
            isbn: t.books?.isbn || staticMatch?.isbn,
            genres: t.books?.genres || [t.books?.genre || staticMatch?.genres?.[0] || "Fiction"],
            pageCount: t.books?.page_count || staticMatch?.pageCount || 320,
            publishedDate: t.books?.published_date || staticMatch?.publishedDate || "2023",
            rating: t.books?.rating ? Number(t.books.rating) : (staticMatch?.rating || 4.5),
            moods: t.books?.moods || staticMatch?.moods || [],
          },
          trending: {
            bookId: t.book_id,
            trendScore: Number(t.trend_score),
            week: t.week,
            source: t.source,
            mentions: t.mentions,
            pickOfWeek: Boolean(t.pick_of_week),
          },
        };
      });
      return NextResponse.json({ trending });
    }

    return NextResponse.json({ trending: getTrendingBooks() });
  } catch (err) {
    console.error("Trending route error:", err);
    return NextResponse.json({ trending: getTrendingBooks() });
  }
}
