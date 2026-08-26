"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Library,
  NotebookPen,
  Quote,
  Sparkles,
  Users,
  BarChart3,
  Flame,
  Settings,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { UserAvatar } from "@/components/user-avatar";

const NAV_ITEMS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/library", label: "My Library", icon: Library },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/quotes", label: "Quote Vault", icon: Quote },
  { href: "/word-bloom", label: "Word Bloom", icon: Sparkles },
  { href: "/clubs", label: "Book Clubs", icon: Users },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/trending", label: "Trending", icon: Flame },
];

const MOBILE_NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/library", label: "Library", icon: Library },
  { href: "/word-bloom", label: "Word", icon: Sparkles },
  { href: "/profile", label: "Me", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile, user } = useAuth();
  const name = (profile?.name && profile.name.trim() && profile.name !== profile.email)
    ? profile.name
    : (user?.user_metadata?.name || "Reader");
  const email = profile?.email || user?.email || "";
  const avatarUrl = profile?.avatar_url;

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-cream-200/60 bg-cream-50/80 backdrop-blur-md lg:flex sticky top-0">
      <div className="flex h-16 items-center gap-2 border-b border-cream-200/60 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-300 to-rose-400 shadow-bloom">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-display text-lg font-bold leading-none text-ink-900">
            BookBloom
          </p>
          <p className="text-[10px] text-ink-500">bloom into your story</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-rose-100 text-rose-600 shadow-sm"
                      : "text-ink-600 hover:bg-cream-200/60 hover:text-ink-900"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px]",
                      active ? "text-rose-500" : "text-ink-500"
                    )}
                    size={18}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-cream-200/60 p-3">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-cream-200/60"
        >
          <UserAvatar name={name} avatarUrl={avatarUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-900">
              {name}
            </p>
            <p className="truncate text-xs text-ink-500">{email}</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-cream-200/60 bg-cream-50/95 backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-5 px-2 py-1.5">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-rose-500" : "text-ink-500"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function TopBar() {
  const { profile, user } = useAuth();
  const name = (profile?.name && profile.name.trim() && profile.name !== profile.email)
    ? profile.name
    : (user?.user_metadata?.name || "Reader");
  const avatarUrl = profile?.avatar_url;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-cream-200/60 bg-cream-50/80 px-4 backdrop-blur-md lg:hidden">
      <Link href="/home" className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-300 to-rose-400">
          <BookOpen className="h-4 w-4 text-white" />
        </div>
        <p className="font-display text-lg font-bold text-ink-900">BookBloom</p>
      </Link>
      <Link href="/profile">
        <UserAvatar name={name} avatarUrl={avatarUrl} size="sm" />
      </Link>
    </header>
  );
}
