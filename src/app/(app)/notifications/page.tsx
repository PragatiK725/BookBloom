"use client";

import { useEffect, useState } from "react";
import { Bell, Flame, Target, MessageCircle, BookOpen, Sparkles, Trophy, CheckCheck, Loader2 } from "lucide-react";
import { Container, SectionTitle, Card, Badge, Button } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

const typeIconMap: Record<string, { icon: any; color: string }> = {
  streak: { icon: Flame, color: "bg-amber-100 text-amber-600" },
  goal: { icon: Target, color: "bg-rose-100 text-rose-500" },
  club: { icon: MessageCircle, color: "bg-sage-100 text-sage-600" },
  recommendation: { icon: Sparkles, color: "bg-rose-100 text-rose-500" },
  trending: { icon: Sparkles, color: "bg-rose-100 text-rose-500" },
  finished: { icon: BookOpen, color: "bg-sage-100 text-sage-600" },
  milestone: { icon: Trophy, color: "bg-amber-100 text-amber-600" },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNotifications() {
      setLoading(true);
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications || []);
        }
      } catch (e) {
        console.error("Notifications fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadNotifications();
  }, []);

  async function markAllAsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readAll: true }),
      });
    } catch (e) {
      console.warn("Mark all read error:", e);
    }
  }

  async function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.warn("Mark read error:", e);
    }
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-500">Stay in the loop</p>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            <Bell className="h-7 w-7 text-rose-500" />
            Notifications
          </h1>
        </div>
        {notifications.some((n) => !n.read) && (
          <Button variant="outline" onClick={markAllAsRead} className="text-xs">
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </Button>
        )}
      </header>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const config = typeIconMap[n.type] || {
              icon: Bell,
              color: "bg-rose-100 text-rose-500",
            };
            const Icon = config.icon;

            return (
              <div
                key={n.id}
                onClick={() => markAsRead(n.id)}
                className="cursor-pointer"
              >
                <Card
                  className={`flex items-start gap-4 p-4 transition-all hover:shadow-soft ${
                    !n.read
                      ? "border-rose-200 bg-gradient-to-r from-rose-50/60 to-white"
                      : ""
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-ink-900">{n.title}</p>
                      {!n.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-rose-400" />
                      )}
                    </div>
                    <p className="text-sm text-ink-600">{n.body}</p>
                    <div className="mt-1 flex items-center justify-between text-xs text-ink-400">
                      <span>{timeAgo(n.createdAt)}</span>
                      {n.link && (
                        <Link
                          href={n.link}
                          className="font-medium text-rose-500 hover:underline"
                        >
                          View →
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
