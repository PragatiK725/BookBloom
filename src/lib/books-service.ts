import { createAdminClient, isServerSupabaseConfigured } from "./supabase/server";
import { BOOKS } from "./data";
import type { Book } from "./types";

// Helper to sanitize text
function cleanText(text?: string): string {
  if (!text) return "";
  return text.replace(/<[^>]*>?/gm, "").trim();
}

// Transform Google Books volume into Book model
function parseGoogleBook(item: any): Book {
  const vi = item.volumeInfo || {};
  const externalId = `gb_${item.id}`;
  const isbn =
    vi.industryIdentifiers?.find((id: any) => id.type === "ISBN_13")?.identifier ||
    vi.industryIdentifiers?.find((id: any) => id.type === "ISBN_10")?.identifier ||
    "";

  // High quality cover URL
  let coverUrl =
    vi.imageLinks?.thumbnail ||
    vi.imageLinks?.smallThumbnail ||
    (isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg` : "");

  if (coverUrl.startsWith("http://")) {
    coverUrl = coverUrl.replace("http://", "https://");
  }
  if (!coverUrl) {
    coverUrl = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80";
  }

  const genres = vi.categories && vi.categories.length > 0 ? vi.categories : ["Fiction"];

  return {
    id: externalId,
    externalId,
    title: vi.title || "Untitled",
    author: vi.authors ? vi.authors.join(", ") : "Unknown Author",
    description: cleanText(vi.description) || "A compelling story waiting to be explored.",
    coverUrl,
    isbn,
    genres,
    pageCount: vi.pageCount || 320,
    publishedDate: vi.publishedDate || "2023",
    rating: vi.averageRating || (4.0 + (Math.abs(item.id.charCodeAt(0) % 10) / 10)),
    moods: ["Thought-provoking", "Cozy"],
  };
}

// Transform Open Library doc into Book model
function parseOpenLibraryDoc(doc: any): Book {
  const workKey = doc.key ? doc.key.replace("/works/", "") : `ol_${doc.cover_edition_key || Math.random()}`;
  const externalId = `ol_${workKey}`;
  const coverId = doc.cover_i || doc.cover_edition_key;
  const coverUrl = coverId
    ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
    : "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80";

  const genres = doc.subject ? doc.subject.slice(0, 3) : ["Fiction"];

  return {
    id: externalId,
    externalId,
    title: doc.title || "Untitled",
    author: doc.author_name ? doc.author_name.join(", ") : "Unknown Author",
    description: "An engaging title discovered on Open Library.",
    coverUrl,
    isbn: doc.isbn ? doc.isbn[0] : undefined,
    genres,
    pageCount: doc.number_of_pages_median || 300,
    publishedDate: doc.first_publish_year ? String(doc.first_publish_year) : "2022",
    rating: doc.ratings_average ? Number(doc.ratings_average.toFixed(1)) : 4.3,
    moods: ["Adventurous", "Thought-provoking"],
  };
}

// Search real books from Google Books & Open Library with database caching
export async function searchRealBooks(query: string, options: { genre?: string; mood?: string; limit?: number } = {}): Promise<Book[]> {
  const q = query.trim();
  const limit = options.limit || 12;

  // If no query and no genre, return initial catalog
  if (!q && !options.genre) {
    return BOOKS.slice(0, limit);
  }

  const results: Book[] = [];
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY ? `&key=${process.env.GOOGLE_BOOKS_API_KEY}` : "";

  // 1. Try Google Books API
  try {
    let searchTerm = q;
    if (options.genre) {
      searchTerm += ` subject:${options.genre}`;
    }
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchTerm)}&maxResults=${limit}&orderBy=relevance${apiKey}`,
      { next: { revalidate: 3600 } }
    );

    if (res.ok) {
      const data = await res.json();
      if (data.items && Array.isArray(data.items)) {
        data.items.forEach((item: any) => {
          results.push(parseGoogleBook(item));
        });
      }
    }
  } catch (err) {
    console.warn("Google Books search failed, falling back to Open Library:", err);
  }

  // 2. If Google Books gave few results, supplement with Open Library API
  if (results.length < 4 && q) {
    try {
      const olRes = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=${limit}`,
        { next: { revalidate: 3600 } }
      );
      if (olRes.ok) {
        const olData = await olRes.json();
        if (olData.docs && Array.isArray(olData.docs)) {
          olData.docs.slice(0, limit - results.length).forEach((doc: any) => {
            results.push(parseOpenLibraryDoc(doc));
          });
        }
      }
    } catch (err) {
      console.warn("Open Library search failed:", err);
    }
  }

  // 3. Fallback matching against curated catalog if external APIs fail or return 0
  if (results.length === 0) {
    const qLower = q.toLowerCase();
    const local = BOOKS.filter((b) => {
      const matchesQ =
        !q ||
        b.title.toLowerCase().includes(qLower) ||
        b.author.toLowerCase().includes(qLower) ||
        b.description.toLowerCase().includes(qLower) ||
        b.genres.some((g) => g.toLowerCase().includes(qLower));

      const matchesGenre = !options.genre || b.genres.includes(options.genre);
      const matchesMood = !options.mood || b.moods?.includes(options.mood);

      return matchesQ && matchesGenre && matchesMood;
    });
    return local.slice(0, limit);
  }

  // Deduplicate results
  const seen = new Set<string>();
  const unique = results.filter((b) => {
    const key = b.title.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Async sync to Supabase database so books exist in DB for relationships
  if (isServerSupabaseConfigured() && unique.length > 0) {
    const admin = createAdminClient();
    try {
      const rows = unique.map((b) => ({
        external_id: b.externalId || b.id,
        title: b.title,
        author: b.author,
        description: b.description,
        cover_url: b.coverUrl,
        isbn: b.isbn || null,
        genre: b.genres[0] || "Fiction",
        genres: b.genres,
        moods: b.moods || [],
        page_count: b.pageCount,
        published_date: b.publishedDate,
        rating: b.rating || 4.5,
      }));
      await admin.from("books").upsert(rows, { onConflict: "external_id" });
    } catch (e) {
      // Non-blocking sync
    }
  }

  return unique.slice(0, limit);
}

// Fetch single book details by ID or external ID
export async function getBookDetails(id: string): Promise<Book | null> {
  // 1. Check if ID matches in curated catalog
  const staticMatch = BOOKS.find((b) => b.id === id || b.externalId === id);
  if (staticMatch) return staticMatch;

  // 2. Check Supabase database
  if (isServerSupabaseConfigured()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("books")
        .select("*")
        .or(`id.eq.${id},external_id.eq.${id}`)
        .single();

      if (data) {
        return {
          id: data.id,
          externalId: data.external_id,
          title: data.title,
          author: data.author,
          description: data.description || "",
          coverUrl: data.cover_url,
          isbn: data.isbn,
          genres: data.genres || [data.genre || "Fiction"],
          pageCount: data.page_count || 300,
          publishedDate: data.published_date || "2022",
          rating: data.rating ? Number(data.rating) : 4.5,
          moods: data.moods || [],
        };
      }
    } catch (e) {
      // fall through
    }
  }

  // 3. If ID is a Google Books volume id (e.g. gb_xyz or starts with gb_)
  if (id.startsWith("gb_") || id.length === 12) {
    try {
      const cleanId = id.replace("gb_", "");
      const res = await fetch(`https://www.googleapis.com/books/v1/volumes/${cleanId}`, {
        next: { revalidate: 86400 },
      });
      if (res.ok) {
        const item = await res.json();
        return parseGoogleBook(item);
      }
    } catch (e) {
      // fall through
    }
  }

  return null;
}
