"use client";

import { useState, useEffect, useMemo } from "react";
import { Sparkles, Search, Loader2, Trash2, BookOpen, BookMarked, AlertCircle } from "lucide-react";
import { Container, SectionTitle, Card, Badge, Button } from "@/components/ui";
import { BOOKS } from "@/lib/data";
import type { LearnedWord } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const SUGGESTED_WORDS = [
  "melancholy",
  "ephemeral",
  "ineffable",
  "sonder",
  "petrichor",
  "eloquent",
  "nostalgia",
  "ebullient",
  "luminescent",
  "halcyon",
  "limerence",
  "ethereal",
  "cynosure",
  "redolent",
  "serendipity",
  "wistful",
];

export default function WordBloomPage() {
  const { user } = useAuth();
  const [words, setWords] = useState<LearnedWord[]>([]);
  const [query, setQuery] = useState("");
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookId, setBookId] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState("");

  useEffect(() => {
    async function loadWords() {
      setInitialLoading(true);
      try {
        const res = await fetch("/api/words");
        if (res.ok) {
          const data = await res.json();
          setWords(data.words || []);
        }
      } catch (e) {
        console.error("Words fetch error:", e);
      } finally {
        setInitialLoading(false);
      }
    }
    loadWords();
  }, [user]);

  async function lookupWord(wordToLookup: string) {
    const clean = wordToLookup.trim();
    if (!clean) return;

    setLoading(true);
    setResult(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/ai/word-meaning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: clean,
          context: context.trim(),
          bookId: bookId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(data.error || "Word Bloom couldn't process that word right now. Please try again.");
      } else {
        setResult(data);
      }
    } catch (e) {
      console.error("Word lookup network error:", e);
      setErrorMsg("Word Bloom couldn't connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveWord(w: LearnedWord) {
    if (words.some((x) => x.word.toLowerCase() === w.word.toLowerCase())) return;
    setWords((prev) => [w, ...prev]);

    try {
      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: w.word,
          simpleMeaning: w.simpleMeaning,
          contextualMeaning: w.contextualMeaning,
          example: w.example,
          synonyms: w.synonyms || [],
          antonyms: w.antonyms || [],
          partOfSpeech: w.partOfSpeech,
          bookId: w.bookId || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.word) {
          setWords((prev) => prev.map((item) => (item.id === w.id ? data.word : item)));
        }
      }
    } catch (e) {
      console.warn("Save word error:", e);
    }
  }

  async function deleteWord(id: string) {
    setWords((prev) => prev.filter((x) => x.id !== id));
    try {
      await fetch(`/api/words?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Delete word error:", e);
    }
  }

  const filteredWords = useMemo(() => {
    if (!searchFilter.trim()) return words;
    const q = searchFilter.toLowerCase();
    return words.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.simpleMeaning?.toLowerCase().includes(q) ||
        w.contextualMeaning?.toLowerCase().includes(q)
    );
  }, [words, searchFilter]);

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6">
        <p className="text-sm text-ink-500">AI-powered vocabulary builder</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          Word Bloom
        </h1>
        <p className="mt-1 text-ink-500">
          Look up any word. Get a meaning tailored to your reading.
        </p>
      </header>

      {/* Lookup card */}
      <Card className="mb-8 bg-gradient-to-br from-rose-50 via-cream-50 to-sage-50">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-500">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900">
              What does this word mean?
            </h2>
            <p className="text-xs text-ink-500">
              Type a word, add a sentence, and BookBloom AI will explain it.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lookupWord(query)}
              placeholder="e.g. melancholy"
              className="h-12 flex-1 rounded-xl border border-cream-300 bg-white/80 px-4 text-base font-medium text-ink-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
            />
            <Button
              variant="primary"
              onClick={() => lookupWord(query)}
              disabled={loading || !query.trim()}
              className="h-12 px-6 font-semibold"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Look up
            </Button>
          </div>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Optional: paste the sentence you found it in, e.g. 'The character felt melancholy after leaving home.'"
            className="h-20 w-full rounded-xl border border-cream-300 bg-white/80 p-3 text-sm italic text-ink-700 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
          <select
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            className="h-10 w-full rounded-xl border border-cream-300 bg-white/80 px-3 text-sm outline-none focus:border-rose-400"
          >
            <option value="">— Not from a specific book —</option>
            {BOOKS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} — {b.author}
              </option>
            ))}
          </select>
        </div>

        {errorMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-ink-500">Try:</span>
          {SUGGESTED_WORDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setQuery(w);
                lookupWord(w);
              }}
              className="rounded-full border border-cream-300 bg-white/80 px-2.5 py-0.5 text-xs text-ink-700 transition hover:border-rose-300 hover:bg-rose-50"
            >
              {w}
            </button>
          ))}
        </div>
      </Card>

      {/* Result card */}
      {result && (
        <div className="mb-10 animate-slide-up">
          <WordResultCard
            result={result}
            onSave={() =>
              saveWord({
                id: `w-${Date.now()}`,
                word: result.word,
                simpleMeaning: result.simpleMeaning,
                contextualMeaning: result.contextualMeaning,
                example: result.example || result.exampleSentence,
                synonyms: result.synonyms || [],
                antonyms: result.antonyms || [],
                partOfSpeech: result.partOfSpeech,
                bookId: bookId || undefined,
                createdAt: new Date().toISOString(),
              })
            }
            isSaved={words.some(
              (w) => w.word.toLowerCase() === result.word?.toLowerCase()
            )}
          />
        </div>
      )}

      {/* Saved words section */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle
          icon={<BookMarked className="h-5 w-5 text-rose-500" />}
          title="Words I Learned"
          subtitle={`${words.length} words learned · Your vocabulary is blooming`}
        />
        {words.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search saved vocabulary..."
              className="h-9 w-full rounded-xl border border-cream-200 bg-white/80 pl-9 pr-3 text-xs outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
            />
          </div>
        )}
      </div>

      {initialLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : words.length === 0 ? (
        <div className="rounded-bloom border border-dashed border-cream-300 bg-white/40 p-10 text-center">
          <p className="text-sm text-ink-500">
            Save a word from above to start your vocabulary collection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredWords.map((w) => {
            const book = w.bookId ? BOOKS.find((b) => b.id === w.bookId) : null;
            return (
              <Card
                key={w.id}
                className="group flex flex-col gap-2 transition-all hover:shadow-bloom"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-ink-900">
                      {w.word}
                    </h3>
                    {w.partOfSpeech && (
                      <span className="text-xs text-ink-400 italic">
                        {w.partOfSpeech}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWord(w.id)}
                    className="rounded-lg p-1.5 text-ink-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-500"
                    title="Delete word"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-sm text-ink-700">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                    Simple
                  </span>
                  <br />
                  {w.simpleMeaning}
                </p>
                {w.contextualMeaning && (
                  <p className="text-sm text-ink-700">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                      In context
                    </span>
                    <br />
                    {w.contextualMeaning}
                  </p>
                )}
                {w.example && (
                  <div className="mt-1 rounded-xl bg-cream-100/70 p-2 text-xs italic text-ink-600">
                    &ldquo;{w.example}&rdquo;
                  </div>
                )}
                {w.synonyms && w.synonyms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {w.synonyms.map((s) => (
                      <Badge key={s} variant="outline" className="text-[10px]">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="mt-auto pt-2 border-t border-cream-200/60 flex items-center justify-between text-xs text-ink-500">
                  {book ? (
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3" /> from {book.title}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span>{formatDate(w.createdAt)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </Container>
  );
}

function WordResultCard({
  result,
  onSave,
  isSaved,
}: {
  result: any;
  onSave: () => void;
  isSaved: boolean;
}) {
  return (
    <Card className="bg-gradient-to-br from-white via-rose-50/40 to-cream-50 border-rose-200">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="font-display text-5xl font-bold text-ink-900 capitalize">
            {result.word}
          </h2>
          {result.partOfSpeech && (
            <p className="mt-1 text-sm italic text-ink-500">
              {result.partOfSpeech} · {result.tone}
            </p>
          )}
        </div>
        <Button
          variant={isSaved ? "secondary" : "primary"}
          onClick={onSave}
          disabled={isSaved}
          className="shadow-bloom"
        >
          {isSaved ? "✓ Saved in Vocabulary" : "+ Save to Words I Learned"}
        </Button>
      </div>

      <div className="space-y-4">
        <Section
          label="Simple meaning"
          color="rose"
          content={result.simpleMeaning}
        />
        {result.contextualMeaning && (
          <Section
            label="In this context"
            color="sage"
            content={result.contextualMeaning}
          />
        )}
        {(result.example || result.exampleSentence) && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Example
            </p>
            <div className="rounded-xl border border-rose-200/60 bg-rose-50/50 p-3 font-display text-base italic text-ink-800">
              &ldquo;{result.example || result.exampleSentence}&rdquo;
            </div>
          </div>
        )}
        {result.synonyms && result.synonyms.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Synonyms
            </p>
            <div className="flex flex-wrap gap-1.5">
              {result.synonyms.map((s: string) => (
                <Badge key={s} variant="rose">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {result.antonyms && result.antonyms.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Antonyms
            </p>
            <div className="flex flex-wrap gap-1.5">
              {result.antonyms.map((s: string) => (
                <Badge key={s} variant="outline">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function Section({
  label,
  content,
  color,
}: {
  label: string;
  content: string;
  color: "rose" | "sage" | "amber";
}) {
  const c = {
    rose: "bg-rose-100 text-rose-600",
    sage: "bg-sage-100 text-sage-600",
    amber: "bg-amber-100 text-amber-600",
  }[color];
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
        <span className={cn("h-1.5 w-1.5 rounded-full", c.split(" ")[0])} />
        {label}
      </p>
      <p className="text-base leading-relaxed text-ink-800">{content}</p>
    </div>
  );
}
