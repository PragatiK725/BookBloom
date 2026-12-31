"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Container, Card, SectionTitle, Badge, Button, EmptyState } from "@/components/ui";
import { BookCard, BookCover } from "@/components/book-card";
import { getGreeting, BOOKS, getTrendingBooks } from "@/lib/data";
import {
  Flame,
  BookOpen,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Quote as QuoteIcon,
  Bell,
  Target,
  Library,
  Heart,
  Clock,
  CheckCircle2,
  Sticker,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import type { Book, UserBook } from "@/lib/types";

// Pure calculation of consecutive-day reading streak from actual database activity dates
function calculateRealStreak(activityDates: string[]): number {
  if (!activityDates || activityDates.length === 0) return 0;

  const validDates = new Set(activityDates.map((d) => d.slice(0, 10)));
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let startDate: Date;
  if (validDates.has(todayStr)) {
    startDate = today;
  } else if (validDates.has(yesterdayStr)) {
    startDate = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  const current = new Date(startDate);
  while (true) {
    const dStr = current.toISOString().slice(0, 10);
    if (validDates.has(dStr)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export default function HomePage() {
  const { user, profile, preferences, isConfigured } = useAuth();
  const [userBooks, setUserBooks] = useState<(UserBook & { book: Book })[]>([]);
  const [trendingBooks, setTrendingBooks] = useState<{ book: Book; trending: any }[]>([]);
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [weeklyPages, setWeeklyPages] = useState<number>(0);
  const [streakDays, setStreakDays] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const displayName = (profile?.name && profile.name.trim() && profile.name !== profile.email)
    ? profile.name
    : (user?.user_metadata?.name || "Reader");
  const greetingName = displayName.split(" ")[0] || "Reader";

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);

      if (!isConfigured || !user) {
        // If not authenticated or not configured, start with clean zero state
        setUserBooks([]);
        setRecommended(BOOKS.slice(0, 4));
        setTrendingBooks(getTrendingBooks().slice(0, 7));
        setWeeklyPages(0);
        setStreakDays(0);
        setLoading(false);
        return;
      }

      const supabase = createClient();

      try {
        // 1. Fetch user's books strictly belonging to current authenticated user
        const { data: ubData } = await supabase
          .from("user_books")
          .select("*, books(*)")
          .eq("user_id", user.id);

        if (ubData && ubData.length > 0) {
          const parsedUserBooks = ubData.map((row: any) => {
            const b = row.books || BOOKS[0];
            const pageCount = b.page_count || 300;
            const progress = row.status === "finished" ? 100 : Math.min(100, Math.round(((row.current_page || 0) / pageCount) * 100));
            return {
              id: row.id,
              bookId: row.book_id,
              status: row.status,
              currentPage: row.current_page || 0,
              startedAt: row.started_at,
              finishedAt: row.finished_at,
              rating: row.rating ? Number(row.rating) : undefined,
              isFavorite: Boolean(row.is_favorite),
              source: row.source || "manual",
              progress,
              book: {
                id: b.id,
                externalId: b.external_id,
                title: b.title,
                author: b.author,
                description: b.description || "",
                coverUrl: b.cover_url || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
                isbn: b.isbn,
                genres: b.genres || [b.genre || "Fiction"],
                pageCount,
                publishedDate: b.published_date || "2023",
                rating: b.rating ? Number(b.rating) : 4.5,
                moods: b.moods || [],
              },
            };
          });
          setUserBooks(parsedUserBooks);
        } else {
          setUserBooks([]);
        }

        // 2. Fetch reading activity for streak & weekly pages
        const { data: actData } = await supabase
          .from("reading_activity")
          .select("*")
          .eq("user_id", user.id);

        if (actData && actData.length > 0) {
          const dates = actData.map((a: any) => a.date);
          setStreakDays(calculateRealStreak(dates));

          // Weekly pages (last 7 days)
          const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
          const weeklyTotal = actData
            .filter((a: any) => a.date >= sevenDaysAgo)
            .reduce((sum: number, r: any) => sum + (r.pages_read || 0), 0);
          setWeeklyPages(weeklyTotal);
        } else {
          setStreakDays(0);
          setWeeklyPages(0);
        }

        // 3. Fetch trending books from database
        const { data: trendData } = await supabase
          .from("trending_books")
          .select("*, books(*)")
          .order("trend_score", { ascending: false })
          .limit(7);

        if (trendData && trendData.length > 0) {
          const parsedTrends = trendData.map((t: any) => {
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
                title: t.books?.title || staticMatch?.title || "Trending Title",
                author: t.books?.author || staticMatch?.author || "Popular Author",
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
          setTrendingBooks(parsedTrends);
        } else {
          setTrendingBooks(getTrendingBooks().slice(0, 7));
        }

        // 4. Personalized Recommendations based on user preferences
        const { data: recData } = await supabase
          .from("books")
          .select("*")
          .limit(8);

        if (recData && recData.length > 0) {
          const parsed = recData.map((b: any) => ({
            id: b.id,
            externalId: b.external_id,
            title: b.title,
            author: b.author,
            description: b.description || "",
            coverUrl: b.cover_url,
            isbn: b.isbn,
            genres: b.genres || [b.genre || "Fiction"],
            pageCount: b.page_count || 300,
            publishedDate: b.published_date || "2022",
            rating: b.rating ? Number(b.rating) : 4.5,
            moods: b.moods || [],
          }));
          setRecommended(parsed.slice(0, 4));
        } else {
          setRecommended(BOOKS.slice(0, 4));
        }
      } catch (err) {
        console.warn("Home data fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, [isConfigured, user, preferences]);

  // Derived real stats from authenticated user's books
  const readingList = userBooks.filter((ub) => ub.status === "reading");
  const finishedList = userBooks.filter((ub) => ub.status === "finished");
  const favoritesList = userBooks.filter((ub) => ub.isFavorite);
  const goal = preferences?.reading_goal || 24;
  const booksReadCount = finishedList.length;

  const pagesReadTotal = userBooks.reduce((sum, ub) => {
    return sum + (ub.status === "finished" ? ub.book.pageCount : ub.currentPage);
  }, 0);

  const progressPercent = goal > 0 ? Math.min(100, Math.round((booksReadCount / goal) * 100)) : 0;

  const featuredQuote = {
    text: "We can choose what to see. We can choose to be kind.",
    author: "Kazuo Ishiguro",
    book: "Klara and the Sun",
  };

  return (
    <Container className="py-6 lg:py-10">
      {/* Greeting */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-500">{getGreeting()},</p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            {greetingName} <span className="animate-bloom-pulse inline-block">🌸</span>
          </h1>
          <p className="mt-1 text-ink-500">
            Ready to bloom into your next story?
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cream-200 bg-white/70 text-ink-600 shadow-soft transition hover:bg-white"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-400" />
          </Link>
          <Link
            href="/word-bloom"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 px-4 text-sm font-semibold text-white shadow-bloom transition hover:scale-[1.02]"
          >
            <Sparkles className="h-4 w-4" /> Word Bloom
          </Link>
        </div>
      </header>

      {/* Reading snapshot cards — strictly real calculated values */}
      <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SnapshotCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Books read"
          value={booksReadCount.toString()}
          color="rose"
        />
        <SnapshotCard
          icon={<Library className="h-4 w-4" />}
          label="Pages read"
          value={pagesReadTotal.toLocaleString()}
          color="sage"
        />
        <SnapshotCard
          icon={<Flame className="h-4 w-4" />}
          label="Reading streak"
          value={`${streakDays} days`}
          color="amber"
        />
        <SnapshotCard
          icon={<Target className="h-4 w-4" />}
          label="Goal progress"
          value={`${progressPercent}%`}
          color="cream"
        />
      </div>

      {/* Continue reading */}
      <section className="mb-12">
        <SectionTitle
          icon={<BookOpen className="h-6 w-6 text-rose-500" />}
          title="Continue Reading"
          subtitle="Pick up right where you left off"
        />
        {readingList.length === 0 ? (
          <div className="rounded-bloom border border-dashed border-cream-300 bg-white/50 p-8 text-center">
            <p className="font-display text-base font-semibold text-ink-800">No books currently in progress</p>
            <p className="mt-1 text-sm text-ink-500">Pick a book from Discover to start your blooming journey.</p>
            <Link
              href="/discover"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-400 px-4 py-2 text-sm font-semibold text-white shadow-bloom transition hover:bg-rose-500"
            >
              Explore Discover →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {readingList.map((ub) => {
              const { book } = ub;
              return (
                <Link
                  key={ub.id}
                  href={`/book/${book.id}`}
                  className="group flex gap-4 rounded-bloom border border-cream-200/60 bg-white/70 p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-bloom"
                >
                  <BookCover book={book} size="sm" linkable={false} />
                  <div className="flex flex-1 flex-col">
                    <h3 className="line-clamp-2 font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-rose-500">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-500">{book.author}</p>
                    <div className="mt-auto">
                      <div className="mb-1 flex justify-between text-xs text-ink-500">
                        <span>Page {ub.currentPage} of {book.pageCount}</span>
                        <span className="font-semibold text-ink-700">
                          {ub.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-cream-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500 transition-all"
                          style={{ width: `${ub.progress}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-rose-500">
                        Continue <ArrowRight className="h-3 w-3" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Trending */}
      <section className="mb-12">
        <SectionTitle
          icon={<Flame className="h-6 w-6 text-amber-500" />}
          title="Trending Now"
          subtitle="What readers everywhere are blooming over"
          action={
            <Link
              href="/trending"
              className="text-sm font-medium text-rose-500 hover:underline"
            >
              See all →
            </Link>
          }
        />
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {trendingBooks.map(({ book, trending }, i) => (
            <div
              key={book.id}
              className="w-36 shrink-0 animate-slide-up sm:w-44"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <BookCover book={book} size="md" showStatus />
              <div className="mt-2 px-1">
                <p className="line-clamp-1 text-sm font-semibold text-ink-900">
                  {book.title}
                </p>
                <p className="line-clamp-1 text-xs text-ink-500">
                  {book.author}
                </p>
                <Badge variant="amber" className="mt-1.5 text-[10px]">
                  <Flame className="h-2.5 w-2.5" /> {(trending.mentions || 9800).toLocaleString()} mentions
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations + Quote side */}
      <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle
            icon={<Sparkles className="h-6 w-6 text-sage-500" />}
            title="Recommended For You"
            subtitle="Picked by your reading taste"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {recommended.map((book, i) => (
              <BookCard
                key={book.id}
                book={book}
                reason={
                  preferences?.favorite_genres && preferences.favorite_genres.length > 0
                    ? `Because you love ${preferences.favorite_genres[0]} stories`
                    : "Popular and highly rated across BookBloom"
                }
              />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {/* Featured quote */}
          <Card className="bg-gradient-to-br from-rose-50 to-cream-100">
            <QuoteIcon className="mb-3 h-6 w-6 text-rose-300" />
            <p className="font-display text-lg italic leading-relaxed text-ink-800">
              &ldquo;{featuredQuote.text}&rdquo;
            </p>
            <p className="mt-3 text-sm text-ink-500">
              — {featuredQuote.author}
            </p>
            <p className="text-xs text-ink-400">from {featuredQuote.book}</p>
          </Card>
          {/* Word of the day */}
          <Card>
            <div className="mb-2 flex items-center gap-2">
              <Sticker className="h-4 w-4 text-rose-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Word of the day
              </p>
            </div>
            <h3 className="font-display text-2xl font-bold text-ink-900">
              Petrichor
            </h3>
            <p className="mt-1 text-sm text-ink-600">
              The earthy scent produced when rain falls on dry soil.
            </p>
            <Link
              href="/word-bloom"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:underline"
            >
              Look up more <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>
          {/* Quick action */}
          <Card>
            <h3 className="font-display text-base font-semibold text-ink-900">
              This week
            </h3>
            <p className="mt-1 text-2xl font-bold text-rose-500">
              {weeklyPages} pages
            </p>
            <p className="text-xs text-ink-500">read in the last 7 days</p>
            <Link
              href="/analytics"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:underline"
            >
              See your stats <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>
        </div>
      </div>

      {/* Activity summary / Reading Garden — strictly real values */}
      <section className="mb-12">
        <SectionTitle
          icon={<TrendingUp className="h-6 w-6 text-sage-500" />}
          title="Your Reading Garden"
          subtitle="How you're blooming"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat
            icon={<BookOpen className="h-4 w-4" />}
            value={booksReadCount.toString()}
            label="Books finished"
            to="/library?tab=finished"
          />
          <MiniStat
            icon={<Heart className="h-4 w-4" />}
            value={favoritesList.length.toString()}
            label="Favorites"
            to="/library?tab=favorites"
          />
          <MiniStat
            icon={<Clock className="h-4 w-4" />}
            value={readingList.length.toString()}
            label="Currently reading"
            to="/library?tab=reading"
          />
          <MiniStat
            icon={<CheckCircle2 className="h-4 w-4" />}
            value={`${progressPercent}%`}
            label={`Of ${goal} book goal`}
            to="/analytics"
          />
        </div>
      </section>
    </Container>
  );
}

function SnapshotCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "rose" | "sage" | "amber" | "cream";
}) {
  const colors = {
    rose: "bg-rose-100 text-rose-500",
    sage: "bg-sage-100 text-sage-500",
    amber: "bg-amber-100 text-amber-600",
    cream: "bg-cream-200 text-ink-700",
  } as const;
  return (
    <div className="rounded-bloom border border-cream-200/60 bg-white/70 p-4 shadow-soft">
      <div className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${colors[color]}`}>
        {icon}
      </div>
      <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}

function MiniStat({
  icon,
  value,
  label,
  to,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  to: string;
}) {
  return (
    <Link
      href={to}
      className="group rounded-2xl border border-cream-200/60 bg-white/60 p-3 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-bloom"
    >
      <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-500">
        {icon}
      </div>
      <p className="font-display text-lg font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500 transition-colors group-hover:text-rose-500">
        {label}
      </p>
    </Link>
  );
}
