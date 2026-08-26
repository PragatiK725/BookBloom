"use client";

import { useState } from "react";
import { Wand2, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BookCard } from "./book-card";
import type { Book } from "@/lib/types";

const SUGGESTIONS = [
  "A short emotional book with a hopeful ending",
  "Something dark and atmospheric, like Mexican Gothic",
  "A cozy romance set in summer",
  "An adventurous fantasy with a great female lead",
];

export function DiscoverSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [reasoning, setReasoning] = useState("");

  async function handleSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/book-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setResults(data.books || []);
      setReasoning(data.reason || "Matched for your reading taste");
    } catch (err) {
      console.error("AI book search error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch(query)}
          placeholder="Describe the book you want..."
          className="h-12 flex-1 rounded-xl border border-cream-300 bg-white/80 px-4 text-sm text-ink-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
        />
        <button
          type="button"
          onClick={() => handleSearch(query)}
          disabled={loading || !query.trim()}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 px-5 text-sm font-semibold text-white shadow-bloom transition hover:scale-[1.02] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="h-4 w-4" />
          )}
          Find
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQuery(s);
              handleSearch(s);
            }}
            className="rounded-full bg-white/70 px-3 py-1 text-xs text-ink-600 transition hover:bg-rose-100 hover:text-rose-600"
          >
            {s}
          </button>
        ))}
      </div>

      {results && (
        <div className="mt-6 animate-slide-up">
          <div className="mb-3 flex items-center gap-2 text-sm text-sage-600 font-medium">
            <Wand2 className="h-4 w-4 text-sage-500" />
            {reasoning}. Here are books that match your mood and preferences.
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {results.map((book) => (
              <BookCard key={book.id} book={book} reason={reasoning} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
