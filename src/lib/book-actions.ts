import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { Book, BookStatus, UserBook } from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id?: string | null): boolean {
  if (!id) return false;
  return UUID_REGEX.test(id.trim());
}

export const DEFAULT_BOOK_COVER =
  "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80";

export interface SaveBookParams {
  userId: string;
  book: {
    id?: string;
    externalId?: string;
    title: string;
    author: string;
    description?: string;
    coverUrl?: string;
    isbn?: string;
    genres?: string[];
    genre?: string;
    pageCount?: number;
    publishedDate?: string;
    rating?: number;
    moods?: string[];
  };
  status?: BookStatus;
  currentPage?: number;
  isFavorite?: boolean;
  rating?: number;
}

// Local storage helpers for offline/unconfigured fallback
function getLocalKey(userId: string): string {
  return `bookbloom_user_books_${userId.trim()}`;
}

function getLocalLibrary(userId: string): any[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getLocalKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalLibrary(userId: string, items: any[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getLocalKey(userId), JSON.stringify(items));
  } catch (e) {
    console.warn("Could not save to local storage:", e);
  }
}

/**
 * Resolves or inserts the book into public.books,
 * and upserts the user library relationship in public.user_books.
 * Returns the persisted book and user_book records.
 */
export async function saveBookToLibrary({
  userId,
  book,
  status = "want",
  currentPage = 0,
  isFavorite = false,
  rating,
}: SaveBookParams): Promise<{ book: Book; userBook: UserBook }> {
  if (!userId) {
    throw new Error("You must be signed in to save books to your library.");
  }

  const pageCount = book.pageCount && book.pageCount > 0 ? book.pageCount : 300;
  const clampedPage = Math.max(0, Math.min(pageCount, currentPage));
  const isFinished = status === "finished" || clampedPage >= pageCount;
  const finalStatus: BookStatus = isFinished ? "finished" : status;
  const nowIso = new Date().toISOString();

  let cleanRating: number | undefined = undefined;
  if (rating !== undefined && rating >= 1 && rating <= 5) {
    cleanRating = rating;
  }

  // If Supabase is NOT configured, handle via user-scoped local store
  if (!isSupabaseConfigured()) {
    const dbBookId = isValidUuid(book.id) ? book.id! : `book-${Date.now()}`;
    const returnBook: Book = {
      id: dbBookId,
      externalId: book.externalId || (isValidUuid(book.id) ? undefined : book.id),
      title: book.title || "Untitled",
      author: book.author || "Unknown Author",
      description: book.description || "",
      coverUrl: book.coverUrl || DEFAULT_BOOK_COVER,
      isbn: book.isbn,
      genres: book.genres && book.genres.length > 0 ? book.genres : [book.genre || "Fiction"],
      pageCount,
      publishedDate: book.publishedDate || "2023",
      rating: book.rating || 4.5,
      moods: book.moods || ["Thought-provoking"],
    };

    const existingList = getLocalLibrary(userId);
    const existingIndex = existingList.findIndex(
      (item) =>
        item.bookId === dbBookId ||
        item.book?.id === dbBookId ||
        (item.book?.title && item.book.title.toLowerCase() === returnBook.title.toLowerCase())
    );

    const userBookId = existingIndex >= 0 ? existingList[existingIndex].id : `ub-${Date.now()}`;
    const returnUserBook: UserBook = {
      id: userBookId,
      bookId: dbBookId,
      status: finalStatus,
      currentPage: clampedPage,
      startedAt: existingIndex >= 0 ? existingList[existingIndex].startedAt : nowIso,
      finishedAt: isFinished ? nowIso : undefined,
      rating: cleanRating,
      isFavorite: Boolean(isFavorite),
      source: "manual",
      progress: isFinished ? 100 : Math.min(100, Math.round((clampedPage / pageCount) * 100)),
    };

    const entryToSave = {
      ...returnUserBook,
      book: returnBook,
      noteCount: 0,
      quoteCount: 0,
    };

    if (existingIndex >= 0) {
      existingList[existingIndex] = entryToSave;
    } else {
      existingList.unshift(entryToSave);
    }
    setLocalLibrary(userId, existingList);

    return { book: returnBook, userBook: returnUserBook };
  }

  // Supabase is configured: strictly use PostgreSQL public.books & public.user_books
  const supabase = createClient();

  // 1. Resolve or Insert Book in public.books
  let dbBookId: string | null = null;
  let resolvedBookRecord: any = null;

  // A. Check by UUID if book.id is a UUID
  if (isValidUuid(book.id)) {
    const { data: bById, error: idErr } = await supabase
      .from("books")
      .select("*")
      .eq("id", book.id!)
      .maybeSingle();

    if (idErr) {
      console.warn("Lookup by id error:", idErr);
    }
    if (bById) {
      dbBookId = bById.id;
      resolvedBookRecord = bById;
    }
  }

  // B. Check by external_id
  const extId = book.externalId || (isValidUuid(book.id) ? null : book.id);
  if (!dbBookId && extId) {
    const { data: bByExt, error: extErr } = await supabase
      .from("books")
      .select("*")
      .eq("external_id", extId)
      .maybeSingle();

    if (extErr) {
      console.warn("Lookup by external_id error:", extErr);
    }
    if (bByExt) {
      dbBookId = bByExt.id;
      resolvedBookRecord = bByExt;
    }
  }

  // C. Check by title and author
  if (!dbBookId && book.title) {
    const { data: bByTitle, error: titleErr } = await supabase
      .from("books")
      .select("*")
      .ilike("title", book.title.trim())
      .ilike("author", (book.author || "").trim())
      .limit(1)
      .maybeSingle();

    if (titleErr) {
      console.warn("Lookup by title error:", titleErr);
    }
    if (bByTitle) {
      dbBookId = bByTitle.id;
      resolvedBookRecord = bByTitle;
    }
  }

  // D. If book does not exist in public.books, insert it
  if (!dbBookId) {
    const insertPayload: Record<string, any> = {
      title: (book.title || "Untitled").trim(),
      author: (book.author || "Unknown Author").trim(),
      description: (book.description || "").trim(),
      cover_url: (book.coverUrl || DEFAULT_BOOK_COVER).trim(),
      page_count: pageCount,
      genre: (book.genre || book.genres?.[0] || "Fiction").trim(),
      genres: book.genres && book.genres.length > 0 ? book.genres : ["Fiction"],
      moods: book.moods || ["Thought-provoking"],
      published_date: (book.publishedDate || "2023").trim(),
      rating: book.rating || 4.5,
    };

    if (extId) {
      insertPayload.external_id = extId;
    }

    const { data: inserted, error: insertErr } = await supabase
      .from("books")
      .insert(insertPayload)
      .select("*")
      .single();

    if (insertErr) {
      // If external_id unique constraint hit due to concurrent insert, fetch it
      if (insertErr.code === "23505" && extId) {
        const { data: existing } = await supabase
          .from("books")
          .select("*")
          .eq("external_id", extId)
          .single();

        if (existing) {
          dbBookId = existing.id;
          resolvedBookRecord = existing;
        }
      } else {
        console.error("Failed to insert into public.books:", insertErr);
        throw new Error(`Database error saving book details: ${insertErr.message}`);
      }
    } else if (inserted) {
      dbBookId = inserted.id;
      resolvedBookRecord = inserted;
    }
  }

  if (!dbBookId) {
    throw new Error("Could not resolve book record in the database.");
  }

  // 2. Insert or Upsert into public.user_books
  const ubPayload: Record<string, any> = {
    user_id: userId,
    book_id: dbBookId,
    status: finalStatus,
    current_page: clampedPage,
    is_favorite: Boolean(isFavorite),
    source: "manual",
    updated_at: nowIso,
  };

  if (cleanRating !== undefined) {
    ubPayload.rating = cleanRating;
  }
  if (isFinished) {
    ubPayload.finished_at = nowIso;
  }

  const { data: savedUb, error: ubErr } = await supabase
    .from("user_books")
    .upsert(ubPayload, { onConflict: "user_id,book_id" })
    .select("*, books(*)")
    .single();

  if (ubErr) {
    console.error("Failed to upsert into public.user_books:", ubErr);
    throw new Error(`Database error saving to your library: ${ubErr.message}`);
  }

  // If reading progress was logged, record reading_activity
  if (clampedPage > 0) {
    try {
      await supabase.from("reading_activity").insert({
        user_id: userId,
        book_id: dbBookId,
        pages_read: Math.max(1, Math.min(60, clampedPage)),
        date: nowIso.slice(0, 10),
      });
    } catch (e) {
      console.warn("Non-fatal reading activity record warning:", e);
    }
  }

  const bData = savedUb.books || resolvedBookRecord;
  const returnBook: Book = {
    id: bData.id,
    externalId: bData.external_id,
    title: bData.title,
    author: bData.author,
    description: bData.description || "",
    coverUrl: bData.cover_url || DEFAULT_BOOK_COVER,
    isbn: bData.isbn,
    genres: bData.genres || [bData.genre || "Fiction"],
    pageCount: bData.page_count || 300,
    publishedDate: bData.published_date || "2023",
    rating: bData.rating ? Number(bData.rating) : 4.5,
    moods: bData.moods || [],
  };

  const returnUserBook: UserBook = {
    id: savedUb.id,
    bookId: dbBookId,
    status: savedUb.status as BookStatus,
    currentPage: savedUb.current_page || 0,
    startedAt: savedUb.started_at,
    finishedAt: savedUb.finished_at,
    rating: savedUb.rating ? Number(savedUb.rating) : undefined,
    isFavorite: Boolean(savedUb.is_favorite),
    source: (savedUb.source || "manual") as "manual" | "kindle",
    progress: isFinished
      ? 100
      : Math.min(
          100,
          Math.round(((savedUb.current_page || 0) / (bData.page_count || 300)) * 100)
        ),
  };

  return { book: returnBook, userBook: returnUserBook };
}

/**
 * Fetch the user's library record for a given book identifier (UUID or external_id).
 */
export async function getUserBookForBook(
  userId: string,
  bookIdentifier: string,
  bookTitle?: string
): Promise<{ userBook: UserBook | null; dbBookId: string | null }> {
  if (!userId || !bookIdentifier) return { userBook: null, dbBookId: null };

  if (!isSupabaseConfigured()) {
    const list = getLocalLibrary(userId);
    const found = list.find(
      (item) =>
        item.bookId === bookIdentifier ||
        item.book?.id === bookIdentifier ||
        item.book?.externalId === bookIdentifier ||
        (bookTitle && item.book?.title && item.book.title.toLowerCase() === bookTitle.toLowerCase())
    );

    if (found) {
      return {
        dbBookId: found.bookId || found.book?.id || null,
        userBook: {
          id: found.id,
          bookId: found.bookId,
          status: found.status,
          currentPage: found.currentPage || 0,
          startedAt: found.startedAt,
          finishedAt: found.finishedAt,
          rating: found.rating,
          isFavorite: Boolean(found.isFavorite),
          source: found.source || "manual",
          progress: found.progress || 0,
        },
      };
    }
    return { userBook: null, dbBookId: null };
  }

  const supabase = createClient();
  let resolvedDbId: string | null = isValidUuid(bookIdentifier) ? bookIdentifier : null;

  if (!resolvedDbId) {
    const { data: b } = await supabase
      .from("books")
      .select("id")
      .eq("external_id", bookIdentifier)
      .maybeSingle();

    if (b) {
      resolvedDbId = b.id;
    } else if (bookTitle) {
      const { data: bTitle } = await supabase
        .from("books")
        .select("id")
        .ilike("title", bookTitle.trim())
        .limit(1)
        .maybeSingle();
      if (bTitle) resolvedDbId = bTitle.id;
    }
  }

  if (!resolvedDbId) {
    return { userBook: null, dbBookId: null };
  }

  const { data: ubData, error } = await supabase
    .from("user_books")
    .select("*, books(*)")
    .eq("user_id", userId)
    .eq("book_id", resolvedDbId)
    .maybeSingle();

  if (error || !ubData) {
    return { userBook: null, dbBookId: resolvedDbId };
  }

  const pCount = ubData.books?.page_count || 300;
  return {
    dbBookId: resolvedDbId,
    userBook: {
      id: ubData.id,
      bookId: ubData.book_id,
      status: ubData.status as BookStatus,
      currentPage: ubData.current_page || 0,
      startedAt: ubData.started_at,
      finishedAt: ubData.finished_at,
      rating: ubData.rating ? Number(ubData.rating) : undefined,
      isFavorite: Boolean(ubData.is_favorite),
      source: (ubData.source || "manual") as "manual" | "kindle",
      progress:
        ubData.status === "finished"
          ? 100
          : Math.min(100, Math.round(((ubData.current_page || 0) / pCount) * 100)),
    },
  };
}

/**
 * Remove a user's book from their library.
 */
export async function removeBookFromLibrary(
  userId: string,
  userBookId: string
): Promise<void> {
  if (!userId || !userBookId) return;

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    await supabase.from("user_books").delete().eq("id", userBookId).eq("user_id", userId);
  } else if (typeof window !== "undefined") {
    try {
      const key = getLocalKey(userId);
      const raw = localStorage.getItem(key);
      if (raw) {
        const items = JSON.parse(raw).filter((item: any) => item.id !== userBookId);
        localStorage.setItem(key, JSON.stringify(items));
      }
    } catch {}
  }
}

/**
 * Update reading progress for a user's library book.
 */
export async function updateUserBookProgress(
  userId: string,
  userBookId: string,
  newPage: number,
  totalPages: number,
  bookId?: string
): Promise<void> {
  const clamped = Math.max(0, Math.min(totalPages, newPage));
  const isFinished = clamped >= totalPages;
  const nextStatus = isFinished ? "finished" : "reading";
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    await supabase
      .from("user_books")
      .update({
        current_page: clamped,
        status: nextStatus,
        finished_at: isFinished ? nowIso : null,
        updated_at: nowIso,
      })
      .eq("id", userBookId)
      .eq("user_id", userId);

    if (clamped > 0) {
      try {
        await supabase.from("reading_activity").insert({
          user_id: userId,
          book_id: bookId || null,
          pages_read: Math.max(1, Math.min(60, clamped)),
          date: nowIso.slice(0, 10),
        });
      } catch {}
    }
  } else if (typeof window !== "undefined") {
    try {
      const key = getLocalKey(userId);
      const raw = localStorage.getItem(key);
      if (raw) {
        const items = JSON.parse(raw).map((item: any) => {
          if (item.id === userBookId) {
            return {
              ...item,
              currentPage: clamped,
              status: nextStatus,
              finishedAt: isFinished ? nowIso : item.finishedAt,
              progress: isFinished
                ? 100
                : Math.min(100, Math.round((clamped / totalPages) * 100)),
            };
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(items));
      }
    } catch {}
  }
}

/**
 * Toggle favorite status in user library.
 */
export async function toggleFavoriteInLibrary(
  userId: string,
  userBookId: string,
  currentFav: boolean
): Promise<boolean> {
  const nextFav = !currentFav;
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createClient();
    await supabase
      .from("user_books")
      .update({ is_favorite: nextFav, updated_at: nowIso })
      .eq("id", userBookId)
      .eq("user_id", userId);
  } else if (typeof window !== "undefined") {
    try {
      const key = getLocalKey(userId);
      const raw = localStorage.getItem(key);
      if (raw) {
        const items = JSON.parse(raw).map((item: any) => {
          if (item.id === userBookId) {
            return { ...item, isFavorite: nextFav };
          }
          return item;
        });
        localStorage.setItem(key, JSON.stringify(items));
      }
    } catch {}
  }

  return nextFav;
}
