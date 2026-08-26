import Link from "next/link";
import { BookOpen, Sparkles, Quote as QuoteIcon, Heart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bloom-pattern">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-sage-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-cream-200/60 blur-3xl" />

      <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-300 to-rose-500 shadow-bloom">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-2xl font-bold text-ink-900">
            BookBloom
          </span>
        </div>
        <Link
          href="/login"
          className="rounded-full border border-cream-300 bg-white/70 px-5 py-2 text-sm font-medium text-ink-800 shadow-soft backdrop-blur transition-all hover:bg-white"
        >
          Sign in
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 pt-12 pb-24 text-center sm:pt-20">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200/60 bg-white/70 px-4 py-1.5 text-xs font-medium text-rose-600 shadow-soft backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          AI-powered reading companion
        </div>
        <h1 className="font-display text-5xl font-bold leading-tight text-ink-900 sm:text-7xl">
          Discover. Read. <br className="hidden sm:block" />
          <span className="gradient-text-bloom">Remember. Connect.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-600 sm:text-xl">
          Your entire reading life — books, notes, quotes, words you've learned,
          book clubs, and personalized discoveries — in one cozy, blooming
          corner of the internet.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/signup"
            className="group flex h-14 items-center gap-2 rounded-2xl bg-gradient-to-br from-rose-300 to-rose-500 px-8 text-base font-semibold text-white shadow-bloom transition-all hover:scale-[1.02] hover:shadow-2xl"
          >
            Start your bloom
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/login"
            className="h-14 rounded-2xl border border-cream-300 bg-white/70 px-8 text-base font-semibold text-ink-800 shadow-soft backdrop-blur transition-all hover:bg-white"
          >
            Sign in
          </Link>
        </div>
        <p className="mt-4 text-xs text-ink-500">
          Free forever. No credit card. Just blooming.
        </p>

        {/* Feature grid */}
        <div className="mt-24 grid w-full grid-cols-1 gap-5 sm:grid-cols-3">
          <Feature
            icon={<BookOpen className="h-5 w-5" />}
            color="rose"
            title="Personalized home"
            description="A dashboard that knows your favorite genres, your last page, and what's next."
          />
          <Feature
            icon={<Sparkles className="h-5 w-5" />}
            color="sage"
            title="AI Word Bloom"
            description="Look up any word in context. Save them all in your personal vocabulary."
          />
          <Feature
            icon={<QuoteIcon className="h-5 w-5" />}
            color="cream"
            title="Quote Vault"
            description="A beautiful home for the lines that change how you see the world."
          />
        </div>
        <div className="mt-6 grid w-full grid-cols-1 gap-5 sm:grid-cols-3">
          <Feature
            icon={<Heart className="h-5 w-5" />}
            color="rose"
            title="Book clubs"
            description="Find your people. Share quotes, discuss chapters, read together."
          />
          <Feature
            icon={<BookOpen className="h-5 w-5" />}
            color="sage"
            title="Reading analytics"
            description="Streaks, goals, monthly charts, and your favorite authors ranked."
          />
          <Feature
            icon={<Sparkles className="h-5 w-5" />}
            color="cream"
            title="Bookstagram Trending"
            description="See what readers everywhere are falling in love with this week."
          />
        </div>
      </main>

      <footer className="relative z-10 border-t border-cream-200/60 py-8 text-center text-sm text-ink-500">
        <p>
          Made with 🌸 for readers — BookBloom
        </p>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "rose" | "sage" | "cream";
}) {
  const bg = {
    rose: "bg-rose-100 text-rose-500",
    sage: "bg-sage-100 text-sage-500",
    cream: "bg-cream-200 text-ink-600",
  }[color];
  return (
    <div className="rounded-bloom border border-cream-200/60 bg-white/70 p-6 text-left shadow-soft backdrop-blur transition-all hover:-translate-y-1 hover:shadow-bloom">
      <div
        className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}
      >
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-ink-900">
        {title}
      </h3>
      <p className="mt-1 text-sm text-ink-600">{description}</p>
    </div>
  );
}
