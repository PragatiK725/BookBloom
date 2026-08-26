"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Users,
  MessageCircle,
  Plus,
  Lock,
  Globe,
  Calendar,
  Sparkles,
  Quote as QuoteIcon,
  AlertTriangle,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { Container, Card, Badge, Button, SectionTitle } from "@/components/ui";
import { BookCover } from "@/components/book-card";
import { UserAvatar } from "@/components/user-avatar";
import { CLUBS, BOOKS } from "@/lib/data";
import { timeAgo } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

export default function ClubDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, profile } = useAuth();
  const [club, setClub] = useState<any>(null);
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadClub() {
      setLoading(true);
      try {
        const [clubsRes, discRes] = await Promise.all([
          fetch("/api/clubs"),
          fetch(`/api/discussions?clubId=${id}`),
        ]);

        if (clubsRes.ok) {
          const cData = await clubsRes.json();
          const found = (cData.clubs || []).find((c: any) => c.id === id);
          if (found) {
            setClub(found);
            setIsMember(found.isMember);
          } else {
            const staticFound = CLUBS.find((c) => c.id === id);
            setClub(staticFound || null);
          }
        }

        if (discRes.ok) {
          const dData = await discRes.json();
          setDiscussions(dData.discussions || []);
        }
      } catch (err) {
        console.error("Club page error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadClub();
  }, [id]);

  async function handleToggleMembership() {
    const action = isMember ? "leave" : "join";
    setIsMember(!isMember);
    setClub((prev: any) => prev ? {
      ...prev,
      memberCount: prev.memberCount + (action === "join" ? 1 : -1),
    } : prev);

    try {
      await fetch("/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, clubId: id }),
      });
    } catch (e) {
      console.warn("Membership toggle error:", e);
    }
  }

  async function handleCreateDiscussion() {
    if (!newTitle.trim() || !newContent.trim()) return;

    const tempDiscussion = {
      id: `d-${Date.now()}`,
      clubId: id,
      title: newTitle.trim(),
      content: newContent.trim(),
      isSpoiler,
      author: profile?.name || "Reader",
      avatarUrl: profile?.avatar_url || "",
      likes: 0,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    setDiscussions([tempDiscussion, ...discussions]);
    setNewTitle("");
    setNewContent("");
    setIsSpoiler(false);
    setShowNewPost(false);

    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubId: id,
          title: tempDiscussion.title,
          content: tempDiscussion.content,
          isSpoiler: tempDiscussion.isSpoiler,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.discussion) {
          setDiscussions((prev) =>
            prev.map((d) => (d.id === tempDiscussion.id ? data.discussion : d))
          );
        }
      }
    } catch (e) {
      console.warn("Create discussion error:", e);
    }
  }

  async function handleAddReply(discussionId: string) {
    const text = replyInputs[discussionId];
    if (!text || !text.trim()) return;

    const tempReply = {
      id: `r-${Date.now()}`,
      discussionId,
      content: text.trim(),
      author: profile?.name || "Reader",
      avatarUrl: profile?.avatar_url || "",
      likes: 0,
      createdAt: new Date().toISOString(),
    };

    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === discussionId
          ? { ...d, replies: [...(d.replies || []), tempReply] }
          : d
      )
    );
    setReplyInputs((prev) => ({ ...prev, [discussionId]: "" }));

    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "reply",
          discussionId,
          content: tempReply.content,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reply) {
          setDiscussions((prev) =>
            prev.map((d) =>
              d.id === discussionId
                ? {
                    ...d,
                    replies: d.replies.map((r: any) =>
                      r.id === tempReply.id ? data.reply : r
                    ),
                  }
                : d
            )
          );
        }
      }
    } catch (e) {
      console.warn("Add reply error:", e);
    }
  }

  if (loading && !club) {
    return (
      <Container className="py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500" />
      </Container>
    );
  }

  if (!club) return notFound();

  const book = club.currentBook || (club.currentBookId ? BOOKS.find((b) => b.id === club.currentBookId) : BOOKS[0]);

  return (
    <Container className="py-6 lg:py-10">
      <Link
        href="/clubs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-rose-500"
      >
        <ArrowLeft className="h-4 w-4" /> Back to all clubs
      </Link>

      {/* Header banner */}
      <Card className="mb-8 overflow-hidden p-0">
        <div className="relative h-48 sm:h-64">
          <img
            src={club.coverUrl || "https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80"}
            alt={club.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 text-white">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Badge variant={club.isPrivate ? "outline" : "sage"}>
                  {club.isPrivate ? (
                    <span className="flex items-center gap-1">
                      <Lock className="h-3 w-3" /> Private
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" /> Public
                    </span>
                  )}
                </Badge>
                {club.tags?.map((t: string) => (
                  <Badge key={t} variant="rose" className="bg-white/20 text-white border-0">
                    {t}
                  </Badge>
                ))}
              </div>
              <h1 className="font-display text-3xl font-bold sm:text-4xl">
                {club.name}
              </h1>
              <p className="mt-1 text-sm text-cream-200">
                {club.memberCount} members · Next discussion: {club.nextMeeting || "Sunday, 7:00 PM"}
              </p>
            </div>
            <Button
              variant={isMember ? "secondary" : "primary"}
              onClick={handleToggleMembership}
              className="shrink-0"
            >
              {isMember ? "Joined ✓" : "Join Club"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        {/* Main discussions feed */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <SectionTitle
              icon={<MessageCircle className="h-5 w-5 text-rose-500" />}
              title="Discussions"
              subtitle="Join the conversation about the current book"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowNewPost(!showNewPost)}
            >
              <Plus className="h-4 w-4" /> Start Discussion
            </Button>
          </div>

          {/* New discussion form */}
          {showNewPost && (
            <Card className="mb-6 border-rose-200 bg-rose-50/40 p-4">
              <h3 className="mb-3 font-display text-base font-semibold text-ink-900">
                Start a discussion
              </h3>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title (e.g. Chapter 5: What do you think of the ending?)"
                className="mb-2 h-11 w-full rounded-xl border border-cream-200 bg-white px-3 text-sm outline-none focus:border-rose-400"
              />
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Share your thoughts, analysis, or questions..."
                className="h-28 w-full rounded-xl border border-cream-200 bg-white p-3 text-sm outline-none focus:border-rose-400"
              />
              <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-ink-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpoiler}
                    onChange={(e) => setIsSpoiler(e.target.checked)}
                    className="rounded text-rose-500"
                  />
                  <span>Contains plot spoilers</span>
                </label>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowNewPost(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleCreateDiscussion}>
                    Post
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Discussions list */}
          {discussions.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-ink-500">No discussions yet. Be the first to start one!</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {discussions.map((d) => {
                const hiddenSpoiler = d.isSpoiler && !revealedSpoilers[d.id];
                return (
                  <Card
                    key={d.id}
                    className="group flex flex-col gap-3 p-5 transition-all hover:shadow-bloom"
                  >
                    <div className="flex items-start gap-3">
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
                          <span className="text-xs text-ink-500">
                            · {timeAgo(d.createdAt)}
                          </span>
                          {d.isSpoiler && (
                            <Badge variant="amber" className="text-[10px]">
                              <AlertTriangle className="h-3 w-3 inline mr-1" /> Spoiler
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-semibold text-ink-900">
                          {d.title}
                        </h3>
                        {hiddenSpoiler ? (
                          <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex items-center justify-between">
                            <span>This discussion contains plot spoilers.</span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSpoilers({ ...revealedSpoilers, [d.id]: true })
                              }
                              className="font-semibold text-amber-900 underline ml-2"
                            >
                              Reveal Spoiler
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1 text-sm text-ink-700 whitespace-pre-line">
                            {d.content}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Replies */}
                    {d.replies && d.replies.length > 0 && (
                      <div className="ml-12 mt-2 space-y-2 border-l-2 border-cream-200 pl-3">
                        {d.replies.map((r: any) => (
                          <div key={r.id} className="rounded-xl bg-cream-50/80 p-3 text-xs">
                            <div className="flex items-center gap-2 mb-1">
                              <UserAvatar
                                name={r.author}
                                avatarUrl={r.avatarUrl}
                                size="xs"
                                ring={false}
                              />
                              <span className="font-semibold text-ink-800">{r.author}</span>
                              <span className="text-ink-400">· {timeAgo(r.createdAt)}</span>
                            </div>
                            <p className="text-ink-700">{r.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add reply */}
                    <div className="ml-12 mt-2 flex gap-2">
                      <input
                        type="text"
                        value={replyInputs[d.id] || ""}
                        onChange={(e) =>
                          setReplyInputs({ ...replyInputs, [d.id]: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddReply(d.id);
                          }
                        }}
                        placeholder="Reply to this thread..."
                        className="h-9 flex-1 rounded-xl border border-cream-200 bg-white/70 px-3 text-xs outline-none focus:border-rose-400"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddReply(d.id)}
                        className="h-9 rounded-xl bg-rose-400 px-3 text-xs font-semibold text-white transition hover:bg-rose-500"
                      >
                        Reply
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-4">
          {book && (
            <Card>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                Currently reading
              </p>
              <div className="flex gap-3">
                <BookCover book={book} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/book/${book.id}`}
                    className="line-clamp-2 font-display text-base font-semibold text-ink-900 transition-colors hover:text-rose-500"
                  >
                    {book.title}
                  </Link>
                  <p className="text-xs text-ink-500">{book.author}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-ink-500">
                  <span>Club progress</span>
                  <span className="font-semibold text-ink-700">68%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-cream-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500"
                    style={{ width: "68%" }}
                  />
                </div>
              </div>
            </Card>
          )}

          <Card>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Shared quotes
            </p>
            <div className="space-y-3">
              <div className="rounded-xl border border-cream-200 bg-cream-50/80 p-3">
                <QuoteIcon className="mb-1 h-3.5 w-3.5 text-rose-400" />
                <p className="line-clamp-3 font-display text-sm italic text-ink-800">
                  &ldquo;We can choose what to see. We can choose to be kind.&rdquo;
                </p>
                <p className="mt-1 text-xs text-ink-500">— Kazuo Ishiguro</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-sage-50 to-cream-50">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sage-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Members
              </p>
            </div>
            <p className="text-sm text-ink-600">
              The most active members this week
            </p>
            <div className="mt-3 flex -space-x-2">
              {["Maya", "Liam", "Elena", "Sophia"].map((memberName) => (
                <UserAvatar
                  key={memberName}
                  name={memberName}
                  size="sm"
                  className="border-2 border-white shadow-soft"
                />
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
