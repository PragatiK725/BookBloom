"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Mail, Lock, User, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function SignupPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setErrorMsg("Please fill in all fields.");
      return;
    }
    if (form.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const { error } = await signUp(form.name, form.email, form.password);
      if (error) {
        setErrorMsg(error.message || "Failed to create account. Please try again.");
      } else {
        router.push("/onboarding");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-ink-500 transition-colors hover:text-ink-900"
        >
          ← Back home
        </Link>
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-300 to-rose-500 shadow-bloom">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-2xl font-bold text-ink-900">
              BookBloom
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Start blooming today 🌸
          </h1>
          <p className="mt-2 text-ink-500">
            Create your free account — takes 30 seconds.
          </p>

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">
                Your name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-cream-300 bg-white/70 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="Your Name"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-cream-300 bg-white/70 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="you@email.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-cream-300 bg-white/70 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="At least 6 characters"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 font-semibold text-white shadow-bloom transition-all hover:scale-[1.01] disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
                </span>
              ) : (
                <>
                  Create my account
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
            <p className="text-center text-xs text-ink-500">
              By creating an account, you agree to our Terms & Privacy.
            </p>
          </form>

          <p className="mt-8 text-center text-sm text-ink-500">
            Already blooming?{" "}
            <Link href="/login" className="font-medium text-rose-500 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-rose-100 via-cream-100 to-sage-100 lg:flex">
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-sage-200/40 blur-3xl" />
        <div className="relative z-10 flex flex-1 items-center justify-center p-12 text-center">
          <div className="max-w-md">
            <h2 className="font-display text-4xl font-bold text-ink-900">
              Where every page becomes part of you.
            </h2>
            <p className="mt-4 text-lg text-ink-600">
              Track your reading, capture quotes, learn new words, and discover
              your next favorite book — all in one beautiful place.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-left">
              {[
                { i: "📚", t: "Track" },
                { i: "💬", t: "Quotes" },
                { i: "🤖", t: "AI Words" },
                { i: "👥", t: "Clubs" },
                { i: "📊", t: "Analytics" },
                { i: "🔥", t: "Trending" },
              ].map((f) => (
                <div
                  key={f.t}
                  className="rounded-xl border border-cream-200/60 bg-white/70 p-3 shadow-soft backdrop-blur"
                >
                  <div className="text-2xl">{f.i}</div>
                  <div className="mt-1 text-xs font-semibold text-ink-700">
                    {f.t}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
