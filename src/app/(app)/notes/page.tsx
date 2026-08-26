"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  Trash2,
  Edit2,
  Check,
  NotebookPen,
  Lock,
  Users,
  X,
  Loader2,
} from "lucide-react";
import { Container, Card, Badge, Button, EmptyState } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";
import { BOOKS } from "@/lib/data";
import type { Note, NoteCategory, Book } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES: NoteCategory[] = [
  "Personal Thought",
  "Important Idea",
  "Character",
  "Theme",
  "General",
];

const CATEGORY_EMOJI: Record<NoteCategory, string> = {
  "Personal Thought": "💭",
  "Important Idea": "💡",
  Character: "👤",
  Theme: "🎭",
  General: "📝",
};

const CATEGORY_COLORS: Record<NoteCategory, string> = {
  "Personal Thought": "bg-rose-100 text-rose-600 border-rose-200",
  "Important Idea": "bg-amber-100 text-amber-700 border-amber-200",
  Character: "bg-sage-100 text-sage-600 border-sage-200",
  Theme: "bg-purple-100 text-purple-600 border-purple-200",
  General: "bg-cream-200 text-ink-700 border-cream-300",
};

export default function NotesPage() {
  const { user, isConfigured } = useAuth();
  const [notes, setNotes] = useState<(Note & { book?: Book })[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<NoteCategory | "all" | "shared">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNotes() {
      setLoading(true);
      try {
        const res = await fetch("/api/notes");
        if (res.ok) {
          const data = await res.json();
          setNotes(data.notes || []);
        }
      } catch (e) {
        console.error("Notes fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadNotes();
  }, [user]);

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (filter === "shared" && !n.isShared) return false;
      if (
        filter !== "all" &&
        filter !== "shared" &&
        n.category !== filter
      )
        return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          n.content.toLowerCase().includes(q) ||
          n.book?.title.toLowerCase().includes(q) ||
          n.book?.author.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notes, query, filter]);

  async function addNote(note: Note) {
    setNotes([note, ...notes]);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.note) {
          setNotes((prev) => prev.map((n) => (n.id === note.id ? data.note : n)));
        }
      }
    } catch (e) {
      console.warn("Save note error:", e);
    }
  }

  async function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    try {
      await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Delete note error:", e);
    }
  }

  async function toggleShare(id: string) {
    const target = notes.find((n) => n.id === id);
    if (!target) return;
    const nextShared = !target.isShared;
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isShared: nextShared } : n))
    );

    if (isConfigured && user) {
      try {
        const supabase = createClient();
        await supabase.from("notes").update({ is_shared: nextShared }).eq("id", id);
      } catch (e) {
        console.warn("Toggle note share error:", e);
      }
    }
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-500">Your reading journal</p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Notes
          </h1>
        </div>
        <Button variant="primary" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" /> New Note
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
            placeholder="Search notes..."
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
            Shared with club
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium",
                filter === c
                  ? "border-rose-300 bg-rose-100 text-rose-700"
                  : "border-cream-200 bg-white/60 text-ink-600"
              )}
            >
              {CATEGORY_EMOJI[c]} {c}
            </button>
          ))}
        </div>
      </div>

      {/* Notes grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<NotebookPen className="h-6 w-6" />}
          title="No notes yet"
          description="Start a note from any book or click 'New Note' above."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((n) => {
            const book = n.book || BOOKS.find((b) => b.id === n.bookId) || BOOKS[0];
            return (
              <Card
                key={n.id}
                className="group flex flex-col gap-3 transition-all hover:shadow-bloom"
              >
                <div className="flex items-start justify-between gap-2">
                  <Badge
                    className={cn(
                      "border text-[10px]",
                      CATEGORY_COLORS[n.category] || CATEGORY_COLORS["Personal Thought"]
                    )}
                  >
                    {CATEGORY_EMOJI[n.category]} {n.category}
                  </Badge>
                  <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => toggleShare(n.id)}
                      className={cn(
                        "rounded-lg p-1.5 transition",
                        n.isShared
                          ? "bg-rose-100 text-rose-500"
                          : "text-ink-400 hover:bg-cream-200/60"
                      )}
                      title={n.isShared ? "Shared with Club" : "Private Note"}
                    >
                      {n.isShared ? (
                        <Users className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(n.id)}
                      className="rounded-lg p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-500"
                      title="Delete note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="line-clamp-5 text-sm leading-relaxed text-ink-800">
                  {n.content}
                </p>
                <div className="mt-auto flex items-center justify-between text-xs text-ink-500 pt-2 border-t border-cream-200/60">
                  <div className="flex items-center gap-2 min-w-0">
                    {book.coverUrl && (
                      <img
                        src={book.coverUrl}
                        alt=""
                        className="h-6 w-4 rounded object-cover"
                      />
                    )}
                    <span className="truncate text-ink-700">{book.title}</span>
                    {n.pageNumber && (
                      <span className="text-ink-400">· p.{n.pageNumber}</span>
                    )}
                  </div>
                  <span>{formatDate(n.createdAt)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {showAdd && (
        <AddNoteModal
          onClose={() => setShowAdd(false)}
          onSave={(n) => {
            addNote(n);
            setShowAdd(false);
          }}
        />
      )}
    </Container>
  );
}

function AddNoteModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (n: Note) => void;
}) {
  const [content, setContent] = useState("");
  const [bookId, setBookId] = useState(BOOKS[0].id);
  const [category, setCategory] = useState<NoteCategory>("Personal Thought");
  const [page, setPage] = useState("");
  const [shared, setShared] = useState(false);

  function save() {
    if (!content.trim()) return;
    onSave({
      id: `n-${Date.now()}`,
      bookId,
      content: content.trim(),
      category,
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
            New Note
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
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="h-32 w-full rounded-xl border border-cream-200 bg-white/70 p-3 text-sm text-ink-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="h-10 rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            >
              {BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as NoteCategory)}
              className="h-10 rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_EMOJI[c]} {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              value={page}
              onChange={(e) => setPage(e.target.value)}
              placeholder="Page # (optional)"
              className="h-10 rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            />
            <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-cream-200 bg-white/70 px-3 text-sm">
              <span>Share with club</span>
              <input
                type="checkbox"
                checked={shared}
                onChange={(e) => setShared(e.target.checked)}
                className="h-4 w-4 rounded text-rose-400 focus:ring-rose-200"
              />
            </label>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            <Check className="h-4 w-4" /> Save note
          </Button>
        </div>
      </Card>
    </div>
  );
}
