"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  Quote as QuoteIcon,
  Trash2,
  Heart,
  Users,
  Lock,
  X,
  Check,
  Loader2,
} from "lucide-react";
import { Container, Card, Badge, Button, EmptyState } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";
import { BOOKS } from "@/lib/data";
import type { Quote, QuoteTheme, Book } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

const THEMES: QuoteTheme[] = [
  "Love",
  "Hope",
  "Friendship",
  "Growth",
  "Life",
  "Courage",
  "Loss",
  "Wisdom",
];

const THEME_COLORS: Record<QuoteTheme, string> = {
  Love: "bg-rose-100 text-rose-600",
  Hope: "bg-amber-100 text-amber-700",
  Friendship: "bg-sage-100 text-sage-600",
  Growth: "bg-sage-200 text-sage-700",
  Life: "bg-cream-200 text-ink-700",
  Courage: "bg-rose-200 text-rose-700",
  Loss: "bg-purple-100 text-purple-600",
  Wisdom: "bg-amber-200 text-amber-800",
};

export default function QuoteVaultPage() {
  const { user, isConfigured } = useAuth();
  const [quotes, setQuotes] = useState<(Quote & { book?: Book })[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<QuoteTheme | "all" | "shared">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadQuotes() {
      setLoading(true);
      try {
        const res = await fetch("/api/quotes");
        if (res.ok) {
          const data = await res.json();
          setQuotes(data.quotes || []);
        }
      } catch (e) {
        console.error("Quotes fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadQuotes();
  }, [user]);

  const filtered = useMemo(() => {
    return quotes.filter((q) => {
      if (filter === "shared" && !q.isShared) return false;
      if (filter !== "all" && filter !== "shared" && q.theme !== filter)
        return false;
      if (query) {
        const ql = query.toLowerCase();
        return (
          q.text.toLowerCase().includes(ql) ||
          q.book?.title.toLowerCase().includes(ql) ||
          q.book?.author.toLowerCase().includes(ql)
        );
      }
      return true;
    });
  }, [quotes, query, filter]);

  async function addQuote(q: Quote) {
    setQuotes([q, ...quotes]);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(q),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.quote) {
          setQuotes((prev) => prev.map((item) => (item.id === q.id ? data.quote : item)));
        }
      }
    } catch (e) {
      console.warn("Save quote error:", e);
    }
  }

  async function deleteQuote(id: string) {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    try {
      await fetch(`/api/quotes?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Delete quote error:", e);
    }
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-500">A home for the words that change you</p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Quote Vault
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {quotes.length} quotes collected
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" /> Save Quote
        </Button>
      </header>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quotes, books, or authors..."
            className="h-11 w-full rounded-xl border border-cream-200 bg-white/70 pl-10 pr-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium",
              filter === "all"
                ? "border-rose-300 bg-rose-100 text-rose-700"
                : "border-cream-200 bg-white/60 text-ink-600"
            )}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter("shared")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium",
              filter === "shared"
                ? "border-rose-300 bg-rose-100 text-rose-700"
                : "border-cream-200 bg-white/60 text-ink-600"
            )}
          >
            Shared
          </button>
          {THEMES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium",
                filter === t
                  ? "border-rose-300 bg-rose-100 text-rose-700"
                  : "border-cream-200 bg-white/60 text-ink-600"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Quote cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<QuoteIcon className="h-6 w-6" />}
          title="No quotes yet"
          description="Save a powerful line from any book to start your vault."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((q) => {
            const book = q.book || BOOKS.find((b) => b.id === q.bookId) || BOOKS[0];
            return (
              <Card
                key={q.id}
                className="group relative flex flex-col gap-4 overflow-hidden bg-gradient-to-br from-cream-50 to-white p-6 transition-all hover:shadow-bloom"
              >
                <div
                  className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-rose-100/40 blur-2xl"
                  aria-hidden
                />
                <QuoteIcon className="h-8 w-8 text-rose-300" />
                <p className="line-clamp-5 font-display text-lg italic leading-relaxed text-ink-800">
                  &ldquo;{q.text}&rdquo;
                </p>
                <div className="mt-auto flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold text-ink-900">
                      — {book.author}
                    </p>
                    <p className="line-clamp-1 text-xs text-ink-500">
                      {book.title}
                      {q.pageNumber && ` · p.${q.pageNumber}`}
                    </p>
                  </div>
                  <Badge className={cn("text-[10px]", THEME_COLORS[q.theme] || THEME_COLORS["Wisdom"])}>
                    {q.theme}
                  </Badge>
                </div>
                <div className="flex items-center justify-between border-t border-cream-200 pt-3 text-xs text-ink-500">
                  <div className="flex items-center gap-1.5">
                    {q.isShared ? (
                      <>
                        <Users className="h-3 w-3 text-rose-500" />
                        <span className="text-rose-600">Shared</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Private</span>
                      </>
                    )}
                    <span className="text-ink-300">·</span>
                    <span>{formatDate(q.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => deleteQuote(q.id)}
                      className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-500"
                      title="Delete quote"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showAdd && (
        <AddQuoteModal
          onClose={() => setShowAdd(false)}
          onSave={(q) => {
            addQuote(q);
            setShowAdd(false);
          }}
        />
      )}
    </Container>
  );
}

function AddQuoteModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (q: Quote) => void;
}) {
  const [text, setText] = useState("");
  const [bookId, setBookId] = useState(BOOKS[0].id);
  const [theme, setTheme] = useState<QuoteTheme>("Wisdom");
  const [page, setPage] = useState("");
  const [shared, setShared] = useState(false);

  function save() {
    if (!text.trim()) return;
    onSave({
      id: `q-${Date.now()}`,
      bookId,
      text: text.trim(),
      theme,
      pageNumber: page ? parseInt(page) : undefined,
      isShared: shared,
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-lg bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-ink-900">
            Save a Quote
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-500 hover:bg-cream-200/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="The quote..."
            className="h-28 w-full rounded-xl border border-cream-200 bg-white/70 p-3 text-sm text-ink-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
          <select
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            className="h-10 w-full rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
          >
            {BOOKS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} — {b.author}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as QuoteTheme)}
              className="h-10 rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            >
              {THEMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={page}
              onChange={(e) => setPage(e.target.value)}
              placeholder="Page # (optional)"
              className="h-10 rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            />
          </div>
          <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-cream-200 bg-white/70 px-3 text-sm">
            <span>Share with book club</span>
            <input
              type="checkbox"
              checked={shared}
              onChange={(e) => setShared(e.target.checked)}
              className="h-4 w-4 rounded text-rose-400 focus:ring-rose-200"
            />
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            <Check className="h-4 w-4" /> Save
          </Button>
        </div>
      </Card>
    </div>
  );
}
