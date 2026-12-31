"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Heart,
  BookOpen,
  Bookmark,
  Check,
  Star,
  Trash2,
  Filter,
  Loader2,
  Plus,
} from "lucide-react";
import { Container, EmptyState, Card, Badge } from "@/components/ui";
import { BookCover } from "@/components/book-card";
import { cn } from "@/lib/utils";
import type { BookStatus, UserBook, Book } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import {
  removeBookFromLibrary,
  updateUserBookProgress,
  toggleFavoriteInLibrary,
} from "@/lib/book-actions";

const TABS: { id: BookStatus | "all"; label: string; icon: React.ReactNode }[] = [
  { id: "all", label: "All Books", icon: <BookOpen className="h-4 w-4" /> },
  { id: "reading", label: "Currently Reading", icon: <BookOpen className="h-4 w-4" /> },
  { id: "want", label: "Want to Read", icon: <Bookmark className="h-4 w-4" /> },
  { id: "finished", label: "Finished", icon: <Check className="h-4 w-4" /> },
  { id: "favorite", label: "Favorites", icon: <Heart className="h-4 w-4" /> },
  { id: "kindle", label: "Kindle", icon: <span className="text-xs">📖</span> },
];

export default function LibraryPage() {
  const { user, isConfigured } = useAuth();
  const [tab, setTab] = useState<BookStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState<string | null>(null);
  const [userBooks, setUserBooks] = useState<
    (UserBook & { book: Book; noteCount: number; quoteCount: number })[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Load real user books strictly associated with authenticated user
  useEffect(() => {
    async function fetchLibrary() {
      setLoading(true);
      if (!user) {
        setUserBooks([]);
        setLoading(false);
        return;
      }

      if (!isConfigured) {
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem(`bookbloom_user_books_${user.id}`);
            if (raw) {
              const list = JSON.parse(raw);
              setUserBooks(list);
            } else {
              setUserBooks([]);
            }
          } catch {
            setUserBooks([]);
          }
        }
        setLoading(false);
        return;
      }

      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("user_books")
          .select("*, books(*), notes(id), quotes(id)")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false });

        if (error) {
          console.error("Fetch library query error:", error);
          setUserBooks([]);
          return;
        }

        if (data && data.length > 0) {
          const parsed = data
            .filter((row: any) => Boolean(row.books))
            .map((row: any) => {
              const b = row.books;
              const pageCount = b.page_count || 300;
              const progress =
                row.status === "finished"
                  ? 100
                  : Math.min(
                      100,
                      Math.round(((row.current_page || 0) / pageCount) * 100)
                    );
              return {
                id: row.id,
                bookId: row.book_id,
                status: row.status as BookStatus,
                currentPage: row.current_page || 0,
                startedAt: row.started_at,
                finishedAt: row.finished_at,
                rating: row.rating ? Number(row.rating) : undefined,
                isFavorite: Boolean(row.is_favorite),
                source: (row.source || "manual") as "manual" | "kindle",
                progress,
                book: {
                  id: b.id,
                  externalId: b.external_id,
                  title: b.title,
                  author: b.author,
                  description: b.description || "",
                  coverUrl:
                    b.cover_url ||
                    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
                  isbn: b.isbn,
                  genres: b.genres || [b.genre || "Fiction"],
                  pageCount,
                  publishedDate: b.published_date || "2023",
                  rating: b.rating ? Number(b.rating) : 4.5,
                  moods: b.moods || [],
                },
                noteCount: row.notes?.length || 0,
                quoteCount: row.quotes?.length || 0,
              };
            });
          setUserBooks(parsed);
        } else {
          setUserBooks([]);
        }
      } catch (err) {
        console.error("Fetch library error:", err);
        setUserBooks([]);
      } finally {
        setLoading(false);
      }
    }

    fetchLibrary();

    const handleFocus = () => {
      fetchLibrary();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [isConfigured, user]);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    userBooks.forEach((ub) => {
      ub.book.genres?.forEach((g) => set.add(g));
    });
    return Array.from(set);
  }, [userBooks]);

  const filtered = useMemo(() => {
    let list = userBooks;
    if (tab === "favorite") {
      list = list.filter((ub) => ub.isFavorite);
    } else if (tab === "kindle") {
      list = list.filter((ub) => ub.source === "kindle");
    } else if (tab !== "all") {
      list = list.filter((ub) => ub.status === tab);
    }

    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (ub) =>
          ub.book.title.toLowerCase().includes(q) ||
          ub.book.author.toLowerCase().includes(q)
      );
    }
    if (genreFilter) {
      list = list.filter((ub) => ub.book.genres?.includes(genreFilter));
    }
    return list;
  }, [userBooks, tab, query, genreFilter]);

  async function handleToggleFavorite(ubId: string, currentFav: boolean) {
    if (!user) return;
    const nextFav = !currentFav;
    setUserBooks((prev) =>
      prev.map((ub) => (ub.id === ubId ? { ...ub, isFavorite: nextFav } : ub))
    );

    try {
      await toggleFavoriteInLibrary(user.id, ubId, currentFav);
    } catch (e) {
      console.warn("Favorite error:", e);
    }
  }

  async function handleUpdatePage(ubId: string, newPage: number, totalPages: number) {
    if (!user) return;
    const clamped = Math.max(0, Math.min(totalPages, newPage));
    const isFinished = clamped >= totalPages;
    const nextStatus = isFinished ? "finished" : "reading";
    const progress = Math.min(100, Math.round((clamped / totalPages) * 100));

    const targetUb = userBooks.find((u) => u.id === ubId);

    setUserBooks((prev) =>
      prev.map((ub) =>
        ub.id === ubId
          ? {
              ...ub,
              currentPage: clamped,
              status: nextStatus,
              progress,
              finishedAt: isFinished ? new Date().toISOString() : ub.finishedAt,
            }
          : ub
      )
    );

    try {
      await updateUserBookProgress(
        user.id,
        ubId,
        newPage,
        totalPages,
        targetUb?.bookId
      );
    } catch (e) {
      console.warn("Page progress error:", e);
    }
  }

  async function handleRemoveBook(ubId: string) {
    if (!user) return;
    setUserBooks((prev) => prev.filter((ub) => ub.id !== ubId));
    try {
      await removeBookFromLibrary(user.id, ubId);
    } catch (e) {
      console.warn("Remove book error:", e);
    }
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6">
        <p className="text-sm text-ink-500">Your shelves</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          My Library
        </h1>
      </header>

      {/* Tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {TABS.map((t) => {
          const active = tab === t.id;
          const count = userBooks.filter((ub) => {
            if (t.id === "favorite") return ub.isFavorite;
            if (t.id === "kindle") return ub.source === "kindle";
            if (t.id === "all") return true;
            return ub.status === t.id;
          }).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all",
                active
                  ? "border-rose-300 bg-rose-100 text-rose-700 shadow-soft"
                  : "border-cream-200 bg-white/60 text-ink-700 hover:border-rose-200"
              )}
            >
              {t.icon}
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[10px] font-bold",
                  active ? "bg-rose-200 text-rose-700" : "bg-cream-200 text-ink-600"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & filter */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your library..."
            className="h-11 w-full rounded-xl border border-cream-200 bg-white/70 pl-10 pr-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
        </div>
        {allGenres.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <Filter className="h-4 w-4 shrink-0 text-ink-400" />
            <button
              type="button"
              onClick={() => setGenreFilter(null)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium",
                !genreFilter
                  ? "border-rose-300 bg-rose-50 text-rose-600"
                  : "border-cream-200 bg-white/60 text-ink-600"
              )}
            >
              All
            </button>
            {allGenres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g === genreFilter ? null : g)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition",
                  genreFilter === g
                    ? "border-rose-300 bg-rose-50 text-rose-600"
                    : "border-cream-200 bg-white/60 text-ink-600 hover:border-rose-200"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No books here yet"
          description={
            tab === "all"
              ? "Your library is empty. Find books in Discover and click 'Add to My Library' to start building your personal shelves."
              : tab === "reading"
                ? "Start a book from Discover and it will bloom here."
                : tab === "want"
                  ? "Add a book to your wishlist from Discover."
                  : tab === "finished"
                    ? "Finish a book to add it to your accomplishments shelf."
                    : tab === "favorite"
                      ? "Mark books as favorite to collect them here."
                      : tab === "kindle"
                        ? "Import your Kindle books to view them on this shelf."
                        : "Once you add books, they'll appear here."
          }
          action={
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-400 px-5 py-2.5 text-sm font-semibold text-white shadow-bloom transition hover:bg-rose-500"
            >
              <Plus className="h-4 w-4" /> Find Books to Add
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ub) => {
            const { book } = ub;
            return (
              <Card
                key={ub.id}
                className="group flex flex-col gap-3 p-3 transition-all hover:shadow-bloom"
              >
                <div className="flex gap-3">
                  <BookCover book={book} size="sm" linkable={false} />
                  <div className="flex flex-1 flex-col min-w-0">
                    <Link
                      href={`/book/${book.id}`}
                      className="line-clamp-2 font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-rose-500"
                    >
                      {book.title}
                    </Link>
                    <p className="text-xs text-ink-500">{book.author}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-[10px]">
                        {ub.status === "reading" && "Reading"}
                        {ub.status === "finished" && "Finished"}
                        {ub.status === "want" && "Wishlist"}
                        {ub.status === "favorite" && "Favorite"}
                      </Badge>
                      {ub.source === "kindle" && (
                        <Badge variant="sage" className="text-[10px]">
                          Kindle
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(ub.id, ub.isFavorite)}
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-500"
                      title={ub.isFavorite ? "Unfavorite" : "Favorite"}
                    >
                      <Heart
                        className={cn(
                          "h-4 w-4",
                          ub.isFavorite ? "fill-rose-400 text-rose-400" : ""
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveBook(ub.id)}
                      className="rounded-lg p-1.5 text-ink-300 opacity-0 group-hover:opacity-100 transition hover:bg-rose-50 hover:text-rose-500"
                      title="Remove from library"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {ub.status === "reading" && (
                  <div>
                    <div className="mb-1 flex justify-between text-xs text-ink-500">
                      <span>
                        Page {ub.currentPage}/{book.pageCount}
                      </span>
                      <span className="font-semibold text-ink-700">
                        {ub.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-cream-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500"
                        style={{ width: `${ub.progress}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdatePage(ub.id, ub.currentPage + 20, book.pageCount)
                        }
                        className="text-rose-500 font-medium hover:underline"
                      >
                        +20 pages
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdatePage(ub.id, book.pageCount, book.pageCount)
                        }
                        className="text-sage-600 font-medium hover:underline"
                      >
                        Finish book ✓
                      </button>
                    </div>
                  </div>
                )}

                {ub.rating && (
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "h-3.5 w-3.5",
                          i < ub.rating!
                            ? "fill-amber-400 text-amber-400"
                            : "text-ink-300"
                        )}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-ink-500 mt-auto pt-1 border-t border-cream-200/60">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="text-rose-400">📝</span>
                      {ub.noteCount} notes
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="text-amber-500">💬</span>
                      {ub.quoteCount} quotes
                    </span>
                  </div>
                  <Link
                    href={`/book/${book.id}`}
                    className="font-medium text-rose-500 hover:underline"
                  >
                    Open →
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </Container>
  );
}
