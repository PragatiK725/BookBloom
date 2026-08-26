"use client";

import { useEffect, useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS } from "@/lib/data";
import { Container, Card, Badge, Button, SectionTitle } from "@/components/ui";
import { BookCover } from "@/components/book-card";
import {
  Heart,
  Bookmark,
  PlayCircle,
  PlusCircle,
  MessageCircle,
  Share2,
  Star,
  Calendar,
  BookOpen,
  Sparkles,
  Users,
  ArrowRight,
  Check,
  NotebookPen,
  Quote as QuoteIcon,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import type { Book, Note, Quote, UserBook } from "@/lib/types";

export default function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, preferences, isConfigured } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [userBook, setUserBook] = useState<UserBook | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [recommendations, setRecommendations] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function loadBookData() {
      setLoading(true);
      try {
        // 1. Try finding in static or fetch from API
        const staticMatch = BOOKS.find((b) => b.id === id || b.externalId === id);
        if (staticMatch) {
          setBook(staticMatch);
        } else {
          const res = await fetch(`/api/books/${id}`);
          if (res.ok) {
            const data = await res.json();
            if (data.book) setBook(data.book);
          } else {
            // fallback
            setBook(BOOKS[0]);
          }
        }

        // 2. Fetch User status, notes, quotes if user is logged in
        if (isConfigured && user) {
          const supabase = createClient();
          const { data: ubData } = await supabase
            .from("user_books")
            .select("*")
            .eq("user_id", user.id)
            .eq("book_id", id)
            .maybeSingle();

          if (ubData) {
            setUserBook({
              id: ubData.id,
              bookId: ubData.book_id,
              status: ubData.status,
              currentPage: ubData.current_page || 0,
              startedAt: ubData.started_at,
              finishedAt: ubData.finished_at,
              rating: ubData.rating ? Number(ubData.rating) : undefined,
              isFavorite: Boolean(ubData.is_favorite),
              source: ubData.source || "manual",
              progress: Math.min(100, Math.round(((ubData.current_page || 0) / (staticMatch?.pageCount || 300)) * 100)),
            });
          }

          // Fetch Notes
          const { data: noteData } = await supabase
            .from("notes")
            .select("*")
            .eq("user_id", user.id)
            .eq("book_id", id);

          if (noteData) {
            setNotes(
              noteData.map((n: any) => ({
                id: n.id,
                bookId: n.book_id,
                content: n.content,
                category: n.category,
                pageNumber: n.page_number,
                isShared: Boolean(n.is_shared),
                createdAt: n.created_at,
              }))
            );
          }

          // Fetch Quotes
          const { data: quoteData } = await supabase
            .from("quotes")
            .select("*")
            .eq("user_id", user.id)
            .eq("book_id", id);

          if (quoteData) {
            setQuotes(
              quoteData.map((q: any) => ({
                id: q.id,
                bookId: q.book_id,
                text: q.quote,
                theme: q.theme,
                pageNumber: q.page_number,
                isShared: Boolean(q.is_shared),
                createdAt: q.created_at,
              }))
            );
          }
        }

        setRecommendations(BOOKS.filter((b) => b.id !== id).slice(0, 4));
      } catch (err) {
        console.error("Book page load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadBookData();
  }, [id, isConfigured, user]);

  async function updateBookStatus(status: UserBook["status"], initialPage = 0) {
    if (!book) return;
    setActionLoading(true);

    const updatedUb: UserBook = {
      id: userBook?.id || `ub-${Date.now()}`,
      bookId: book.id,
      status,
      currentPage: initialPage,
      isFavorite: userBook?.isFavorite || false,
      progress: Math.min(100, Math.round((initialPage / book.pageCount) * 100)),
      source: "manual",
      startedAt: new Date().toISOString(),
    };
    setUserBook(updatedUb);

    if (isConfigured && user) {
      try {
        const supabase = createClient();
        await supabase.from("user_books").upsert({
          user_id: user.id,
          book_id: book.id,
          status,
          current_page: initialPage,
          is_favorite: updatedUb.isFavorite,
          started_at: new Date().toISOString(),
          source: "manual",
        }, { onConflict: "user_id,book_id" });
      } catch (e) {
        console.warn("User book update error:", e);
      }
    }
    setActionLoading(false);
  }

  async function toggleFavorite() {
    if (!book) return;
    const newFav = !userBook?.isFavorite;
    const updatedUb: UserBook = {
      id: userBook?.id || `ub-${Date.now()}`,
      bookId: book.id,
      status: userBook?.status || "want",
      currentPage: userBook?.currentPage || 0,
      isFavorite: newFav,
      progress: userBook?.progress || 0,
      source: "manual",
    };
    setUserBook(updatedUb);

    if (isConfigured && user) {
      try {
        const supabase = createClient();
        await supabase.from("user_books").upsert({
          user_id: user.id,
          book_id: book.id,
          status: updatedUb.status,
          current_page: updatedUb.currentPage,
          is_favorite: newFav,
        }, { onConflict: "user_id,book_id" });
      } catch (e) {
        console.warn("Toggle favorite error:", e);
      }
    }
  }

  async function setRating(rating: number) {
    if (!book) return;
    setUserBook((prev) => prev ? { ...prev, rating } : null);

    if (isConfigured && user) {
      try {
        const supabase = createClient();
        await supabase.from("user_books").update({ rating }).eq("user_id", user.id).eq("book_id", book.id);
      } catch (e) {
        console.warn("Set rating error:", e);
      }
    }
  }

  if (loading && !book) {
    return (
      <Container className="py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500" />
        <p className="mt-2 text-sm text-ink-500">Loading book details...</p>
      </Container>
    );
  }

  if (!book) return notFound();

  const favoriteGenres = preferences?.favorite_genres || ["Fiction", "Romance"];
  const reason = `Because you love ${book.genres?.[0] || "Fiction"} stories and enjoy character-driven writing, this title aligns with your reading journey.`;

  return (
    <Container className="py-6 lg:py-10">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-ink-500">
        <Link href="/discover" className="hover:text-rose-500">
          Discover
        </Link>
        <span>/</span>
        <span className="text-ink-700">{book.title}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr]">
        {/* Cover & actions */}
        <div>
          <div className="sticky top-24">
            <div className="mb-6 overflow-hidden rounded-bloom shadow-bloom">
              <Image
                src={book.coverUrl}
                alt={book.title}
                width={400}
                height={600}
                className="h-auto w-full object-cover"
                priority
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={userBook?.status === "want" ? "secondary" : "primary"}
                className="w-full text-xs sm:text-sm"
                onClick={() => updateBookStatus("want")}
                disabled={actionLoading}
              >
                <PlusCircle className="h-4 w-4" /> Add to Library
              </Button>
              <Button
                variant={userBook?.status === "reading" ? "secondary" : "outline"}
                className="w-full text-xs sm:text-sm"
                onClick={() => updateBookStatus("reading", userBook?.currentPage || 1)}
                disabled={actionLoading}
              >
                <PlayCircle className="h-4 w-4" /> Start Reading
              </Button>
              <Button
                variant="outline"
                className="w-full text-xs sm:text-sm"
                onClick={() => updateBookStatus("want")}
              >
                <Bookmark className="h-4 w-4" /> Wishlist
              </Button>
              <Link href="/clubs" className="w-full">
                <Button variant="outline" className="w-full text-xs sm:text-sm">
                  <MessageCircle className="h-4 w-4" /> Discussion
                </Button>
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: book.title, url: window.location.href });
                }
              }}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-ink-600 transition hover:bg-cream-200/60"
            >
              <Share2 className="h-4 w-4" /> Share
            </button>
            <button
              type="button"
              onClick={toggleFavorite}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-rose-500 transition hover:bg-rose-50"
            >
              <Heart className={`h-4 w-4 ${userBook?.isFavorite ? "fill-rose-500" : ""}`} />{" "}
              {userBook?.isFavorite ? "Saved in Favorites" : "Save to favorites"}
            </button>

            {userBook && (
              <div className="mt-4 rounded-bloom border border-cream-200 bg-white/70 p-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Your status
                </p>
                <p className="mt-1 font-semibold text-ink-900">
                  {userBook.status === "reading" && "Currently reading"}
                  {userBook.status === "finished" && "Finished 🎉"}
                  {userBook.status === "want" && "On wishlist"}
                  {userBook.status === "favorite" && "Favorite"}
                </p>
                {userBook.status === "reading" && (
                  <>
                    <p className="mt-1 text-xs text-ink-500">
                      Page {userBook.currentPage} of {book.pageCount}
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500"
                        style={{ width: `${userBook.progress}%` }}
                      />
                    </div>
                  </>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-ink-500">Rate this book:</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setRating(i + 1)}
                        className="p-0.5 hover:scale-110 transition"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            userBook.rating && i < userBook.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-ink-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="mb-2 flex flex-wrap gap-1">
            {book.genres?.map((g) => (
              <Badge key={g} variant="outline">
                {g}
              </Badge>
            ))}
            {book.moods?.map((m) => (
              <Badge key={m} variant="sage">
                {m}
              </Badge>
            ))}
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight text-ink-900 sm:text-5xl">
            {book.title}
          </h1>
          <p className="mt-2 text-lg text-ink-600">by {book.author}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-600">
            {book.rating && (
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-ink-900">
                  {book.rating}
                </span>
                <span>/ 5</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-ink-500" />
              {book.pageCount} pages
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-ink-500" />
              {book.publishedDate}
            </div>
            {book.isbn && (
              <div className="text-xs text-ink-400">ISBN: {book.isbn}</div>
            )}
          </div>

          {/* Why BookBloom recommends */}
          <Card className="mt-6 border-rose-200/60 bg-gradient-to-br from-rose-50 to-cream-50">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-500">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Why BookBloom recommends this
              </p>
            </div>
            <p className="text-sm leading-relaxed text-ink-800">{reason}</p>
          </Card>

          {/* Description */}
          <section className="mt-8">
            <h2 className="mb-3 font-display text-2xl font-semibold text-ink-900">
              About this book
            </h2>
            <p className="text-base leading-relaxed text-ink-700 whitespace-pre-line">
              {book.description}
            </p>
          </section>

          {/* Notes & Quotes from user */}
          {(notes.length > 0 || quotes.length > 0) && (
            <section className="mt-10">
              <SectionTitle
                icon={<NotebookPen className="h-5 w-5 text-rose-500" />}
                title="Your notes & quotes"
                subtitle="What you've captured from this book"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {notes.slice(0, 2).map((n) => (
                  <Card key={n.id} className="border-cream-200">
                    <Badge variant="rose" className="mb-2 text-[10px]">
                      {n.category}
                    </Badge>
                    <p className="line-clamp-3 text-sm text-ink-800">
                      {n.content}
                    </p>
                    {n.pageNumber && (
                      <p className="mt-2 text-xs text-ink-400">
                        Page {n.pageNumber}
                      </p>
                    )}
                  </Card>
                ))}
                {quotes.slice(0, 2).map((q) => (
                  <Card
                    key={q.id}
                    className="border-cream-200 bg-gradient-to-br from-cream-50 to-white"
                  >
                    <QuoteIcon className="mb-2 h-4 w-4 text-rose-400" />
                    <p className="line-clamp-3 font-display text-base italic text-ink-800">
                      &ldquo;{q.text}&rdquo;
                    </p>
                    <Badge variant="amber" className="mt-2 text-[10px]">
                      {q.theme}
                    </Badge>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Reading clubs */}
          <section className="mt-10">
            <SectionTitle
              icon={<Users className="h-5 w-5 text-sage-500" />}
              title="Read together"
              subtitle="Book clubs reading this book"
            />
            <Card>
              <p className="text-sm text-ink-600">
                Join a community of readers exploring <strong>{book.title}</strong>.
              </p>
              <Link
                href="/clubs"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-rose-500 hover:underline"
              >
                Browse clubs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </section>

          {/* Similar books */}
          <section className="mt-10">
            <SectionTitle
              icon={<Sparkles className="h-5 w-5 text-rose-500" />}
              title="You may also love"
            />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {recommendations.map((b) => (
                <div key={b.id} className="flex flex-col items-center text-center">
                  <BookCover book={b} size="sm" className="mx-auto" />
                  <Link
                    href={`/book/${b.id}`}
                    className="mt-2 line-clamp-2 text-sm font-semibold text-ink-900 transition-colors hover:text-rose-500"
                  >
                    {b.title}
                  </Link>
                  <p className="line-clamp-1 text-xs text-ink-500">
                    {b.author}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </Container>
  );
}
