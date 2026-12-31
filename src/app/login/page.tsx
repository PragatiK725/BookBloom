"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Mail, Lock, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const { error, onboardingCompleted } = await signIn(email, password);
      if (error) {
        setErrorMsg(error.message || "Failed to sign in. Please check your credentials.");
      } else {
        if (onboardingCompleted) {
          router.push("/home");
        } else {
          router.push("/onboarding");
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left — form */}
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
            Welcome back, reader 🌸
          </h1>
          <p className="mt-2 text-ink-500">
            Sign in to continue your reading journey.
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
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-cream-300 bg-white/70 pl-10 pr-3 text-sm text-ink-900 placeholder-ink-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-xl border border-cream-300 bg-white/70 pl-10 pr-3 text-sm text-ink-900 placeholder-ink-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-ink-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-cream-300 text-rose-400 focus:ring-rose-200"
                  defaultChecked
                />
                Remember me
              </label>
              <a href="#" className="text-rose-500 hover:underline">
                Forgot password?
              </a>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 font-semibold text-white shadow-bloom transition-all hover:scale-[1.01] disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
                </span>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-cream-200" />
            <span className="text-xs text-ink-500">OR</span>
            <div className="h-px flex-1 bg-cream-200" />
          </div>

          <Link
            href="/signup"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white/70 text-sm font-medium text-ink-700 transition hover:bg-white"
          >
            <span>✨</span> Sign up
          </Link>

          <p className="mt-8 text-center text-sm text-ink-500">
            New to BookBloom?{" "}
            <Link href="/signup" className="font-medium text-rose-500 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Right — illustration */}
      <div className="relative flex overflow-hidden border-t border-cream-200/60 bg-gradient-to-br from-rose-100 via-cream-100 to-sage-100 lg:border-l lg:border-t-0">
        <div className="pointer-events-none absolute -right-28 top-12 h-96 w-96 rounded-full bg-rose-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-sage-200/50 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-cream-50/70 blur-3xl" />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-12 lg:px-10 lg:py-10 xl:px-14 xl:py-12">
          {/* Editorial floating book collage */}
          <div className="relative aspect-[5/4] w-full max-w-[460px] lg:max-w-[540px]">
            {/* Centerpiece: open book blooming with roses */}
            <div className="animate-float-slow absolute left-[18%] top-0 z-20 w-[64%]">
              <div className="group -rotate-1 overflow-hidden rounded-2xl border border-white/90 bg-white/85 p-1.5 shadow-[0_20px_44px_-16px_rgba(31,27,22,0.18)] backdrop-blur-sm transition-transform duration-500 hover:z-40 hover:rotate-0 hover:scale-[1.03]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#FDF5F3]">
                  <Image
                    src="/images/login/open-book-blossoms.jpg"
                    alt="Open hardcover book blooming with blush roses and sage leaves"
                    fill
                    sizes="(max-width: 1024px) 60vw, 360px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>

            {/* Bottom-left: stacked vintage books & teacup */}
            <div
              className="animate-float-slow absolute bottom-[2%] left-[0%] z-30 w-[34%]"
              style={{ animationDelay: "1.4s" }}
            >
              <div className="group -rotate-3 overflow-hidden rounded-2xl border border-white/90 bg-white/85 p-1.5 shadow-[0_18px_36px_-14px_rgba(31,27,22,0.18)] backdrop-blur-sm transition-transform duration-500 hover:z-40 hover:-rotate-1 hover:scale-[1.04]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#FAF5EC]">
                  <Image
                    src="/images/login/books-stack.jpg"
                    alt="Stack of blush, cream, and sage cloth-bound books topped with a teacup and rosebuds"
                    fill
                    sizes="(max-width: 1024px) 32vw, 200px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Bottom-right: linen reading journal & pressed-flower bookmark */}
            <div
              className="animate-float-slow absolute bottom-[5%] right-[0%] z-10 w-[33%]"
              style={{ animationDelay: "2.6s" }}
            >
              <div className="group rotate-3 overflow-hidden rounded-2xl border border-white/90 bg-white/85 p-1.5 shadow-[0_18px_36px_-14px_rgba(31,27,22,0.16)] backdrop-blur-sm transition-transform duration-500 hover:z-40 hover:rotate-1 hover:scale-[1.04]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F8F1E5]">
                  <Image
                    src="/images/login/reading-journal.jpg"
                    alt="Open linen reading journal with a blush silk ribbon, brass fountain pen, and pressed-flower bookmark"
                    fill
                    sizes="(max-width: 1024px) 32vw, 200px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Bottom-center: muted sage book & vintage reading glasses */}
            <div
              className="animate-float-slow absolute bottom-0 left-[33.5%] z-30 w-[33%]"
              style={{ animationDelay: "0.8s" }}
            >
              <div className="group rotate-2 overflow-hidden rounded-2xl border border-white/90 bg-white/85 p-1.5 shadow-[0_18px_36px_-14px_rgba(31,27,22,0.18)] backdrop-blur-sm transition-transform duration-500 hover:z-40 hover:rotate-0 hover:scale-[1.04]">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F2F6F0]">
                  <Image
                    src="/images/login/sage-book-glasses.jpg"
                    alt="Sage-green hardcover book with a blush ribbon bookmark, gold reading glasses, and botanical sprig"
                    fill
                    sizes="(max-width: 1024px) 30vw, 190px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex w-full justify-center xl:mt-10">
            <Quote />
          </div>
        </div>
      </div>
    </div>
  );
}

function Quote() {
  return (
    <div className="max-w-md rounded-bloom border border-cream-200/60 bg-white/70 p-6 text-left shadow-soft backdrop-blur">
      <p className="font-display text-xl italic leading-relaxed text-ink-800">
        &ldquo;A reader lives a thousand lives before he dies. The man who never
        reads lives only one.&rdquo;
      </p>
      <p className="mt-3 text-sm text-ink-500">— George R.R. Martin</p>
    </div>
  );
}
