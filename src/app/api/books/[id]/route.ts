import { NextRequest, NextResponse } from "next/server";
import { getBookDetails } from "@/lib/books-service";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const book = await getBookDetails(id);
    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }
    return NextResponse.json({ book });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch book" }, { status: 500 });
  }
}
