"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Container, SectionTitle, Card, Badge, Button } from "@/components/ui";
import { BookCover } from "@/components/book-card";
import { BOOKS } from "@/lib/data";
import { Users, MessageCircle, Plus, Lock, Globe, X, Check, Loader2 } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { UserAvatar } from "@/components/user-avatar";

export default function ClubsPage() {
  const { user } = useAuth();
  const [clubs, setClubs] = useState<any[]>([]);
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [clubsRes, discRes] = await Promise.all([
          fetch("/api/clubs"),
          fetch("/api/discussions"),
        ]);
        if (clubsRes.ok) {
          const cData = await clubsRes.json();
          setClubs(cData.clubs || []);
        }
        if (discRes.ok) {
          const dData = await discRes.json();
          setDiscussions(dData.discussions || []);
        }
      } catch (e) {
        console.error("Clubs fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  async function handleCreateClub(clubData: any) {
    try {
      const res = await fetch("/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clubData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.club) {
          setClubs([data.club, ...clubs]);
        }
      }
    } catch (e) {
      console.warn("Create club error:", e);
    }
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-500">Find your reading people</p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Book Clubs
          </h1>
          <p className="mt-1 text-ink-500">
            Discuss, share quotes, and read together.
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4" /> Create Club
        </Button>
      </header>

      {/* Featured clubs */}
      <section className="mb-10">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {clubs.map((club) => {
              const book = club.currentBook || (club.currentBookId ? BOOKS.find((b) => b.id === club.currentBookId) : null);
              return (
                <Link
                  key={club.id}
                  href={`/clubs/${club.id}`}
                  className="group flex flex-col overflow-hidden rounded-bloom border border-cream-200/60 bg-white/70 shadow-soft transition-all hover:-translate-y-1 hover:shadow-bloom"
                >
                  <div className="relative h-32 w-full overflow-hidden bg-cream-200">
                    {club.coverUrl && (
                      <Image
                        src={club.coverUrl}
                        alt={club.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
                    <div className="absolute bottom-2 left-3 right-3">
                      <Badge variant="rose" className="text-[10px]">
                        {club.tags?.[0] || "Book Club"}
                      </Badge>
                      <h3 className="mt-1 font-display text-lg font-bold text-white">
                        {club.name}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <p className="line-clamp-2 text-sm text-ink-600">
                      {club.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" /> {(club.memberCount || 12).toLocaleString()} members
                      </span>
                      {club.isPrivate ? (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" /> Private
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="h-3 w-3" /> Public
                        </span>
                      )}
                    </div>
                    {book && (
                      <div className="mt-auto flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50/80 p-2">
                        {book.coverUrl && (
                          <img
                            src={book.coverUrl}
                            alt=""
                            className="h-10 w-7 rounded object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-xs font-semibold text-ink-800">
                            Now reading
                          </p>
                          <p className="line-clamp-1 text-[10px] text-ink-500">
                            {book.title}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent discussions */}
      <section>
        <SectionTitle
          icon={<MessageCircle className="h-5 w-5 text-rose-500" />}
          title="Recent Discussions"
        />
        <div className="space-y-3">
          {discussions.map((d) => {
            const club = clubs.find((c) => c.id === d.clubId);
            return (
              <Card
                key={d.id}
                className="group flex items-start gap-4 p-4 transition-all hover:shadow-bloom"
              >
                <UserAvatar
                  name={d.author}
                  avatarUrl={d.avatarUrl}
                  size="md"
                  className="shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink-900">
                      {d.author || "Reader"}
                    </span>
                    {club && (
                      <span className="text-xs text-ink-500">
                        in {club.name}
                      </span>
                    )}
                    <span className="text-xs text-ink-400">
                      · {timeAgo(d.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-ink-900 transition-colors group-hover:text-rose-500">
                    {d.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-600">
                    {d.content}
                  </p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-ink-500">
                    <span>💬 {(d.replies?.length || 0)} replies</span>
                    <span>❤️ {d.likes || 0} likes</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {showCreateModal && (
        <CreateClubModal
          onClose={() => setShowCreateModal(false)}
          onSave={(club) => {
            handleCreateClub(club);
            setShowCreateModal(false);
          }}
        />
      )}
    </Container>
  );
}

function CreateClubModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (club: any) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [currentBookId, setCurrentBookId] = useState(BOOKS[0].id);
  const [isPrivate, setIsPrivate] = useState(false);

  function handleSubmit() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      currentBookId,
      isPrivate,
      tags: ["Fiction", "Community"],
      coverUrl: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80",
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-lg bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-ink-900">
            Create a Book Club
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
          <div>
            <label className="text-xs font-semibold text-ink-700">Club Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Midnight Chapter Society"
              className="mt-1 h-10 w-full rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does your club read and discuss?"
              className="mt-1 h-24 w-full rounded-xl border border-cream-200 bg-white/70 p-3 text-sm outline-none focus:border-rose-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-700">Initial Book</label>
            <select
              value={currentBookId}
              onChange={(e) => setCurrentBookId(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-cream-200 bg-white/70 px-3 text-sm outline-none focus:border-rose-400"
            >
              {BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            <Check className="h-4 w-4" /> Create Club
          </Button>
        </div>
      </Card>
    </div>
  );
}
