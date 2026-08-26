import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { BOOKS } from "@/lib/data";

const SAMPLE_KINDLE_BOOKS = [
  "00000000-0000-0000-0000-000000000002",
  "00000000-0000-0000-0000-000000000006",
  "00000000-0000-0000-0000-000000000011",
  "00000000-0000-0000-0000-000000000017",
  "00000000-0000-0000-0000-000000000019",
];

export async function POST() {
  await new Promise((r) => setTimeout(r, 600));

  const imported = SAMPLE_KINDLE_BOOKS.map((id, index) => {
    const book = BOOKS.find((b) => b.id === id) || BOOKS[index % BOOKS.length];
    const pageCount = book.pageCount || 320;
    const progressPercent = Math.floor(Math.random() * 60) + 20;
    const currentPage = Math.round((progressPercent / 100) * pageCount);
    return {
      bookId: book.id,
      book,
      currentPage,
      progress: progressPercent,
      importedAt: new Date().toISOString(),
    };
  });

  if (isServerSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Record in kindle_imports table
        await supabase.from("kindle_imports").insert({
          user_id: user.id,
          imported_count: imported.length,
          status: "completed",
        });

        // Insert into user_books
        const rows = imported.map((item) => ({
          user_id: user.id,
          book_id: item.bookId,
          status: "reading",
          current_page: item.currentPage,
          source: "kindle",
        }));

        await supabase.from("user_books").upsert(rows, { onConflict: "user_id,book_id" });
      }
    } catch (err) {
      console.warn("Kindle import database sync error:", err);
    }
  }

  return NextResponse.json({
    success: true,
    imported: imported.length,
    books: imported,
    note: "Demo import complete. Real Kindle sync requires Amazon's official partnership.",
  });
}
