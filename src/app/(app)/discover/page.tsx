"use client";

import { useEffect, useState } from "react";
import { BOOKS, getGenres, getMoods } from "@/lib/data";
import { BookCard } from "@/components/book-card";
import { Container, SectionTitle, Card, Badge } from "@/components/ui";
import { Sparkles, Search, Wand2, Compass, SlidersHorizontal, Loader2 } from "lucide-react";
import { DiscoverSearch } from "@/components/discover-search";
import type { Book } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DiscoverPage() {
  const genres = getGenres();
  const moods = getMoods();
  const [query, setQuery] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [books, setBooks] = useState<Book[]>(BOOKS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    async function fetchBooks() {
      if (!query && !selectedMood && !selectedGenre) {
        setBooks(BOOKS);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (selectedGenre) params.set("genre", selectedGenre);
        if (selectedMood) params.set("mood", selectedMood);

        const res = await fetch(`/api/books/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (isCurrent) {
            setBooks(data.results && data.results.length > 0 ? data.results : []);
          }
        }
      } catch (e) {
        console.error("Discover search error:", e);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchBooks();
    }, 250);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query, selectedMood, selectedGenre]);

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-8">
        <p className="text-sm text-ink-500">Find your next favorite</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          Discover
        </h1>
      </header>

      {/* AI Natural Language Search */}
      <Card className="mb-8 bg-gradient-to-br from-rose-50 via-cream-50 to-sage-50">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-500">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-ink-900">
              Describe your mood
            </h3>
            <p className="text-xs text-ink-500">
              Try: &ldquo;I want a short emotional book with a hopeful ending&rdquo;
            </p>
          </div>
        </div>
        <DiscoverSearch />
      </Card>

      {/* Standard search bar */}
      <div className="mb-8">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, or keyword..."
            className="h-12 w-full rounded-2xl border border-cream-200 bg-white/80 pl-11 pr-4 text-sm text-ink-900 shadow-soft outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
          {loading && (
            <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-rose-500" />
          )}
        </div>
      </div>

      {/* Filters row */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-3">
          <SectionTitle
            icon={<SlidersHorizontal className="h-5 w-5 text-ink-500" />}
            title="Browse by mood"
          />
          {selectedMood && (
            <button
              onClick={() => setSelectedMood(null)}
              className="text-xs text-rose-500 font-medium hover:underline"
            >
              Clear mood
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {moods.map((m) => {
            const active = selectedMood === m;
            return (
              <button
                key={m}
                onClick={() => setSelectedMood(active ? null : m)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium shadow-soft transition",
                  active
                    ? "border-rose-400 bg-rose-100 text-rose-700"
                    : "border-cream-300 bg-white/70 text-ink-700 hover:border-rose-300 hover:bg-rose-50"
                )}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results grid */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-3">
          <SectionTitle
            icon={<Compass className="h-5 w-5 text-rose-500" />}
            title={
              selectedGenre
                ? `${selectedGenre} Books`
                : selectedMood
                  ? `${selectedMood} Reads`
                  : query
                    ? `Results for "${query}"`
                    : "Trending in your moods"
            }
            subtitle={books.length > 0 ? `${books.length} real titles discovered` : undefined}
          />
          {(selectedGenre || selectedMood || query) && (
            <button
              onClick={() => {
                setSelectedGenre(null);
                setSelectedMood(null);
                setQuery("");
              }}
              className="text-xs text-rose-500 font-medium hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {books.length === 0 ? (
          <div className="rounded-bloom border border-dashed border-cream-300 bg-white/40 p-10 text-center">
            <p className="font-display text-base font-semibold text-ink-800">No books found</p>
            <p className="mt-1 text-sm text-ink-500">Try adjusting your keywords, mood, or genre filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* Browse by genre */}
      <section className="mb-12">
        <SectionTitle
          icon={<Sparkles className="h-5 w-5 text-sage-500" />}
          title="Browse by genre"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {genres.map((g) => {
            const count = BOOKS.filter((b) => b.genres.includes(g)).length;
            const active = selectedGenre === g;
            return (
              <button
                key={g}
                onClick={() => setSelectedGenre(active ? null : g)}
                className={cn(
                  "group flex items-center justify-between rounded-2xl border p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-bloom",
                  active
                    ? "border-rose-400 bg-rose-50 text-rose-700"
                    : "border-cream-200 bg-white/70 hover:border-rose-300"
                )}
              >
                <div>
                  <p className="font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-rose-500">
                    {g}
                  </p>
                  <p className="text-xs text-ink-500">{count > 0 ? `${count} books` : "Explore"}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </Container>
  );
}
