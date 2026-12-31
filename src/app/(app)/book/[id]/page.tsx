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
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import {
  saveBookToLibrary,
  getUserBookForBook,
  isValidUuid,
} from "@/lib/book-actions";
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
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadBookData() {
      setLoading(true);
      setFeedbackError(null);
      setFeedbackSuccess(null);
      try {
        // 1. Try finding in static or fetch from API / Supabase
        const staticMatch = BOOKS.find((b) => b.id === id || b.externalId === id);
        let resolvedBook: Book | null = staticMatch || null;

        if (!resolvedBook && isValidUuid(id)) {
          const supabase = createClient();
          const { data: dbBook } = await supabase
            .from("books")
            .select("*")
            .eq("id", id)
            .maybeSingle();

          if (dbBook) {
            resolvedBook = {
              id: dbBook.id,
              externalId: dbBook.external_id,
              title: dbBook.title,
              author: dbBook.author,
              description: dbBook.description || "",
              coverUrl:
                dbBook.cover_url ||
                "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
              isbn: dbBook.isbn,
              genres: dbBook.genres || [dbBook.genre || "Fiction"],
              pageCount: dbBook.page_count || 300,
              publishedDate: dbBook.published_date || "2023",
              rating: dbBook.rating ? Number(dbBook.rating) : 4.5,
              moods: dbBook.moods || [],
            };
          }
        }

        if (!resolvedBook) {
          const res = await fetch(`/api/books/${id}`);
          if (res.ok) {
            const data = await res.json();
            if (data.book) resolvedBook = data.book;
          }
        }

        if (!resolvedBook) {
          resolvedBook = BOOKS[0];
        }
        setBook(resolvedBook);

        // 2. Fetch User status, notes, quotes if user is logged in
        if (isConfigured && user) {
          const { userBook: foundUb, dbBookId } = await getUserBookForBook(
            user.id,
            id,
            resolvedBook?.title
          );

          if (foundUb) {
            setUserBook(foundUb);
          } else {
            setUserBook(null);
          }

          const targetBookIdForQueries = dbBookId || (isValidUuid(id) ? id : null);
          if (targetBookIdForQueries) {
            const supabase = createClient();
            // Fetch Notes
            const { data: noteData } = await supabase
              .from("notes")
              .select("*")
              .eq("user_id", user.id)
              .eq("book_id", targetBookIdForQueries);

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
              .eq("book_id", targetBookIdForQueries);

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

  const isSaved = Boolean(userBook);

  async function handleAddToLibrary() {
    if (!book) return;
    setFeedbackError(null);
    setFeedbackSuccess(null);

    // 1. Validate session
    if (!user) {
      setFeedbackError("Please sign in to add books to your library.");
      return;
    }

    // 2. If already saved, confirm state and prevent redundant requests
    if (isSaved) {
      setFeedbackSuccess("This book is already in your library!");
      return;
    }

    setActionLoading(true);

    try {
      // 3. Save book and library relationship to Supabase
      const { userBook: savedUb } = await saveBookToLibrary({
        userId: user.id,
        book: {
          id: book.id,
          externalId: book.externalId || (isValidUuid(book.id) ? undefined : book.id),
          title: book.title,
          author: book.author,
          description: book.description,
          coverUrl: book.coverUrl,
          isbn: book.isbn,
          genres: book.genres,
          genre: book.genres?.[0] || "Fiction",
          pageCount: book.pageCount,
          publishedDate: book.publishedDate,
          rating: book.rating,
          moods: book.moods,
        },
        status: "want",
        currentPage: 0,
        isFavorite: false,
      });

      // 4. Wait for database operation to succeed; only then turn button green
      setUserBook(savedUb);
      setFeedbackSuccess("Book successfully added to your library!");
    } catch (err: any) {
      // 5. If saving fails, keep button in original state and display clear error message
      console.error("Save to library error:", err);
      setFeedbackError(
        err?.message || "Failed to save book to your library. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleStartReading() {
    if (!book) return;
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (!user) {
      setFeedbackError("Please sign in to start reading this book.");
      return;
    }

    setActionLoading(true);

    try {
      const { userBook: savedUb } = await saveBookToLibrary({
        userId: user.id,
        book: {
          id: book.id,
          externalId: book.externalId || (isValidUuid(book.id) ? undefined : book.id),
          title: book.title,
          author: book.author,
          description: book.description,
          coverUrl: book.coverUrl,
          isbn: book.isbn,
          genres: book.genres,
          genre: book.genres?.[0] || "Fiction",
          pageCount: book.pageCount,
          publishedDate: book.publishedDate,
          rating: book.rating,
          moods: book.moods,
        },
        status: "reading",
        currentPage: userBook?.currentPage && userBook.currentPage > 0 ? userBook.currentPage : 1,
        isFavorite: userBook?.isFavorite || false,
        rating: userBook?.rating,
      });

      setUserBook(savedUb);
      setFeedbackSuccess("Book marked as currently reading!");
    } catch (err: any) {
      console.error("Start reading error:", err);
      setFeedbackError(
        err?.message || "Failed to update reading status. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function toggleFavorite() {
    if (!book) return;
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (!user) {
      setFeedbackError("Please sign in to save books to favorites.");
      return;
    }

    const newFav = !userBook?.isFavorite;

    try {
      const { userBook: savedUb } = await saveBookToLibrary({
        userId: user.id,
        book: {
          id: book.id,
          externalId: book.externalId || (isValidUuid(book.id) ? undefined : book.id),
          title: book.title,
          author: book.author,
          description: book.description,
          coverUrl: book.coverUrl,
          isbn: book.isbn,
          genres: book.genres,
          genre: book.genres?.[0] || "Fiction",
          pageCount: book.pageCount,
          publishedDate: book.publishedDate,
          rating: book.rating,
          moods: book.moods,
        },
        status: userBook?.status || "want",
        currentPage: userBook?.currentPage || 0,
        isFavorite: newFav,
        rating: userBook?.rating,
      });

      setUserBook(savedUb);
    } catch (err: any) {
      console.error("Toggle favorite error:", err);
      setFeedbackError(err?.message || "Failed to update favorite status.");
    }
  }

  async function setRating(newRating: number) {
    if (!book) return;
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (!user) {
      setFeedbackError("Please sign in to rate this book.");
      return;
    }

    try {
      const { userBook: savedUb } = await saveBookToLibrary({
        userId: user.id,
        book: {
          id: book.id,
          externalId: book.externalId || (isValidUuid(book.id) ? undefined : book.id),
          title: book.title,
          author: book.author,
          description: book.description,
          coverUrl: book.coverUrl,
          isbn: book.isbn,
          genres: book.genres,
          genre: book.genres?.[0] || "Fiction",
          pageCount: book.pageCount,
          publishedDate: book.publishedDate,
          rating: book.rating,
          moods: book.moods,
        },
        status: userBook?.status || "want",
        currentPage: userBook?.currentPage || 0,
        isFavorite: userBook?.isFavorite || false,
        rating: newRating,
      });

      setUserBook(savedUb);
    } catch (err: any) {
      console.error("Set rating error:", err);
      setFeedbackError(err?.message || "Failed to set rating.");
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
                variant={isSaved ? "secondary" : "primary"}
                className="w-full text-xs sm:text-sm"
                onClick={handleAddToLibrary}
                disabled={actionLoading}
              >
                {actionLoading && !isSaved ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSaved ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <PlusCircle className="h-4 w-4" />
                )}
                {actionLoading && !isSaved
                  ? "Saving..."
                  : isSaved
                    ? "Added to My Library"
                    : "Add to My Library"}
              </Button>
              <Button
                variant={userBook?.status === "reading" ? "secondary" : "outline"}
                className="w-full text-xs sm:text-sm"
                onClick={handleStartReading}
                disabled={actionLoading}
              >
                {userBook?.status === "reading" ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <PlayCircle className="h-4 w-4" />
                )}
                {userBook?.status === "reading" ? "Reading Now" : "Start Reading"}
              </Button>
              <Button
                variant="outline"
                className="w-full text-xs sm:text-sm"
                onClick={handleAddToLibrary}
                disabled={actionLoading}
              >
                <Bookmark className="h-4 w-4" /> Wishlist
              </Button>
              <Link href="/clubs" className="w-full">
                <Button variant="outline" className="w-full text-xs sm:text-sm">
                  <MessageCircle className="h-4 w-4" /> Discussion
                </Button>
              </Link>
            </div>

            {feedbackError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                <span>{feedbackError}</span>
              </div>
            )}
            {feedbackSuccess && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-sage-200 bg-sage-50 p-3 text-xs text-sage-700">
                <Check className="h-4 w-4 shrink-0 text-sage-600 mt-0.5" />
                <span>{feedbackSuccess}</span>
              </div>
            )}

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
              disabled={actionLoading}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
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
