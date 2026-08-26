import { NextRequest, NextResponse } from "next/server";
import { searchRealBooks } from "@/lib/books-service";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const genre = searchParams.get("genre") || undefined;
  const mood = searchParams.get("mood") || undefined;
  const sort = searchParams.get("sort") || "rating";
  const limit = parseInt(searchParams.get("limit") || "16", 10);

  try {
    let results = await searchRealBooks(q, { genre, mood, limit });

    if (sort === "rating") {
      results = [...results].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === "recent") {
      results = [...results].sort(
        (a, b) =>
          new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
      );
    }

    return NextResponse.json({ results, total: results.length });
  } catch (err) {
    console.error("Book search route error:", err);
    return NextResponse.json({ results: [], total: 0, error: "Search failed" }, { status: 500 });
  }
}
