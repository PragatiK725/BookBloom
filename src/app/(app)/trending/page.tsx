"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container, SectionTitle, Badge, Card } from "@/components/ui";
import { BookCover } from "@/components/book-card";
import { getTrendingBooks, BOOKS } from "@/lib/data";
import { Flame, TrendingUp, Star, Sparkles, ArrowRight, Loader2 } from "lucide-react";

export default function TrendingPage() {
  const [trending, setTrending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTrending() {
      setLoading(true);
      try {
        const res = await fetch("/api/trending");
        if (res.ok) {
          const data = await res.json();
          setTrending(data.trending || []);
        } else {
          setTrending(getTrendingBooks());
        }
      } catch (e) {
        setTrending(getTrendingBooks());
      } finally {
        setLoading(false);
      }
    }
    loadTrending();
  }, []);

  const pickOfWeek = trending.find((t) => t.trending?.pickOfWeek) || trending[0];
  const others = trending.filter((t) => t !== pickOfWeek);

  const popularGenres = [
    { name: "Romance", count: 12400, change: "+18%" },
    { name: "Fantasy", count: 11200, change: "+24%" },
    { name: "Mystery", count: 9800, change: "+9%" },
    { name: "Sci-Fi", count: 8900, change: "+32%" },
    { name: "Literary", count: 7600, change: "+11%" },
  ];

  if (loading && trending.length === 0) {
    return (
      <Container className="py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500" />
      </Container>
    );
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-500">This week, around the world</p>
          <h1 className="flex items-center gap-3 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            🔥 What&apos;s Trending on Bookstagram
          </h1>
          <p className="mt-1 text-ink-500">
            Curated from BookTok, Bookstagram, and reading communities.
          </p>
        </div>
        <Badge variant="amber" className="self-start sm:self-auto">
          <Flame className="h-3 w-3" /> Updated daily
        </Badge>
      </header>

      {/* Pick of the week */}
      {pickOfWeek && (
        <section className="mb-10">
          <SectionTitle
            icon={<Sparkles className="h-5 w-5 text-amber-500" />}
            title="Bookstagram Pick of the Week"
          />
          <Card className="grid grid-cols-1 gap-6 bg-gradient-to-br from-amber-50 via-cream-50 to-rose-50 p-6 sm:grid-cols-[200px_1fr] sm:p-8">
            <div className="mx-auto">
              <BookCover book={pickOfWeek.book} size="md" />
            </div>
            <div>
              <Badge variant="amber" className="mb-3">
                <Flame className="h-3 w-3" /> #1 This Week
              </Badge>
              <h2 className="font-display text-3xl font-bold text-ink-900">
                {pickOfWeek.book.title}
              </h2>
              <p className="mt-1 text-lg text-ink-600">
                by {pickOfWeek.book.author}
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-700">
                {pickOfWeek.book.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                <Badge variant="rose">
                  <TrendingUp className="h-3 w-3" />{" "}
                  {(pickOfWeek.trending?.mentions || 12400).toLocaleString()} mentions
                </Badge>
                <Badge variant="sage">Score: {pickOfWeek.trending?.trendScore || 98}/100</Badge>
                {pickOfWeek.book.rating && (
                  <Badge variant="amber">
                    <Star className="h-3 w-3" /> {pickOfWeek.book.rating} / 5
                  </Badge>
                )}
              </div>
              <Link
                href={`/book/${pickOfWeek.book.id}`}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 px-5 text-sm font-semibold text-white shadow-bloom transition hover:scale-[1.02]"
              >
                See book <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>
      )}

      {/* Most mentioned books */}
      <section className="mb-10">
        <SectionTitle
          icon={<Flame className="h-5 w-5 text-rose-500" />}
          title="Most Mentioned This Week"
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {others.map(({ book, trending: tr }, i) => (
            <Link
              key={book.id}
              href={`/book/${book.id}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative">
                <BookCover book={book} size="sm" linkable={false} />
                <div className="absolute -left-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-rose-500 text-sm font-bold text-white shadow-soft">
                  {i + 2}
                </div>
              </div>
              <h3 className="mt-3 line-clamp-1 font-display text-sm font-semibold text-ink-900 transition-colors group-hover:text-rose-500">
                {book.title}
              </h3>
              <p className="line-clamp-1 text-xs text-ink-500">
                {book.author}
              </p>
              <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500">
                <Flame className="h-3 w-3" /> {(tr?.mentions || 8900).toLocaleString()}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular genres */}
      <section className="mb-10">
        <SectionTitle
          icon={<TrendingUp className="h-5 w-5 text-sage-500" />}
          title="Popular Genres This Week"
          subtitle="Where the conversation is"
        />
        <Card>
          <div className="space-y-3">
            {popularGenres.map((g) => {
              const max = popularGenres[0].count;
              const width = (g.count / max) * 100;
              return (
                <div key={g.name}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-800">{g.name}</span>
                    <span className="text-ink-500">
                      {g.count.toLocaleString()}{" "}
                      <span className="ml-1 text-sage-600">{g.change}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sage-300 to-sage-500"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
    </Container>
  );
}
