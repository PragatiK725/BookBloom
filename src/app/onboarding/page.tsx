"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, BookOpen, Check, Target, Sparkles, Library, Smartphone, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";

const GENRES = [
  "Fiction",
  "Fantasy",
  "Mystery",
  "Romance",
  "Thriller",
  "Sci-Fi",
  "Biography",
  "Self-help",
  "Historical Fiction",
  "Horror",
  "Memoir",
  "Poetry",
  "Literary",
  "Young Adult",
  "Adventure",
  "Mythology",
];

const GOALS = [
  { value: 12, label: "12 books/year", sub: "1 per month" },
  { value: 24, label: "24 books/year", sub: "2 per month" },
  { value: 50, label: "50 books/year", sub: "Almost a book a week" },
  { value: 100, label: "100 books/year", sub: "Reading champion" },
];

const CURRENT_READING = [
  { id: "00000000-0000-0000-0000-000000000001", title: "The Midnight Library", author: "Matt Haig" },
  { id: "00000000-0000-0000-0000-000000000003", title: "The Seven Husbands of Evelyn Hugo", author: "Taylor Jenkins Reid" },
  { id: "00000000-0000-0000-0000-000000000006", title: "People We Meet on Vacation", author: "Emily Henry" },
  { id: "00000000-0000-0000-0000-000000000008", title: "The Invisible Life of Addie LaRue", author: "V.E. Schwab" },
  { id: "00000000-0000-0000-0000-000000000012", title: "The Song of Achilles", author: "Madeline Miller" },
];

const STEPS = [
  { id: 1, title: "Favorite Genres", icon: BookOpen, subtitle: "What do you love to read?" },
  { id: 2, title: "Favorite Authors", icon: Sparkles, subtitle: "Who writes for your soul?" },
  { id: 3, title: "Reading Goal", icon: Target, subtitle: "How many books this year?" },
  { id: 4, title: "Currently Reading", icon: Library, subtitle: "Add a few of your current reads (optional)" },
  { id: 5, title: "Connect Kindle", icon: Smartphone, subtitle: "Sync your reading history" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { updatePreferences, refreshProfile, isConfigured } = useAuth();
  const [step, setStep] = useState(1);
  const [genres, setGenres] = useState<string[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);
  const [authorInput, setAuthorInput] = useState("");
  const [goal, setGoal] = useState(24);
  const [reading, setReading] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFinish() {
    setSaving(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      let targetUserId: string | null = null;

      if (isConfigured) {
        const { data: { user: activeUser } } = await supabase.auth.getUser();
        targetUserId = activeUser?.id || null;
      }

      // 1. Explicitly save preferences to Supabase
      if (isConfigured && targetUserId) {
        const { error: prefError } = await supabase
          .from("user_preferences")
          .upsert({
            user_id: targetUserId,
            favorite_genres: genres,
            favorite_authors: authors,
            reading_goal: goal,
            onboarding_completed: true,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });

        if (prefError) throw prefError;

        // 2. Save selected current books to user_books if any
        if (reading.length > 0) {
          const userBookInserts = reading.map((bookId) => ({
            user_id: targetUserId,
            book_id: bookId,
            status: "reading",
            current_page: 0,
            source: "manual",
          }));
          await supabase
            .from("user_books")
            .upsert(userBookInserts, { onConflict: "user_id,book_id" });
        }
      }

      // 3. Update auth context in memory
      await updatePreferences({
        favorite_genres: genres,
        favorite_authors: authors,
        reading_goal: goal,
        onboarding_completed: true,
      });

      await refreshProfile();
      router.push("/home");
    } catch (e: any) {
      console.error("Onboarding save error:", e);
      setErrorMsg(e.message || "Failed to save onboarding preferences. Please try again.");
      setSaving(false);
    }
  }

  function next() {
    if (step < STEPS.length) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  }

  function back() {
    if (step > 1) setStep(step - 1);
  }

  const currentStep = STEPS[step - 1];
  const Icon = currentStep.icon;

  return (
    <div className="min-h-screen bg-bloom-pattern">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 shadow-bloom">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-ink-900">
            BookBloom
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-ink-700">
            Step {step} of {STEPS.length}
          </span>
          <button
            onClick={handleFinish}
            disabled={saving}
            className="text-ink-500 hover:text-ink-900 disabled:opacity-50"
          >
            Skip for now
          </button>
        </div>
        <div className="mb-8 h-1.5 overflow-hidden rounded-full bg-cream-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500 transition-all duration-500"
            style={{ width: `${(step / STEPS.length) * 100}%` }}
          />
        </div>

        {/* Error banner */}
        {errorMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
            <Icon className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            {currentStep.title}
          </h1>
          <p className="mt-1 text-ink-500">{currentStep.subtitle}</p>
        </div>

        {/* Step content */}
        <div className="flex-1 animate-slide-up">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GENRES.map((g) => {
                const selected = genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      setGenres(
                        selected
                          ? genres.filter((x) => x !== g)
                          : [...genres, g]
                      )
                    }
                    className={cn(
                      "rounded-2xl border p-4 text-left text-sm font-medium transition-all",
                      selected
                        ? "border-rose-300 bg-rose-100 text-rose-700 shadow-soft"
                        : "border-cream-300 bg-white/60 text-ink-700 hover:border-rose-200 hover:bg-rose-50/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{g}</span>
                      {selected && <Check className="h-4 w-4 text-rose-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && authorInput.trim()) {
                      e.preventDefault();
                      setAuthors([...authors, authorInput.trim()]);
                      setAuthorInput("");
                    }
                  }}
                  className="h-12 flex-1 rounded-xl border border-cream-300 bg-white/70 px-4 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="Type an author and press Enter..."
                />
                <button
                  type="button"
                  onClick={() => {
                    if (authorInput.trim()) {
                      setAuthors([...authors, authorInput.trim()]);
                      setAuthorInput("");
                    }
                  }}
                  className="h-12 rounded-xl bg-rose-400 px-5 text-sm font-medium text-white shadow-soft transition hover:bg-rose-500"
                >
                  Add
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {authors.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm text-rose-700"
                  >
                    {a}
                    <button
                      type="button"
                      onClick={() =>
                        setAuthors(authors.filter((x) => x !== a))
                      }
                      className="text-rose-400 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {authors.length === 0 && (
                  <p className="text-sm text-ink-400">
                    Add a few authors you love
                  </p>
                )}
              </div>
              <div className="mt-8 rounded-bloom border border-cream-200/60 bg-white/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Suggestions
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    "Madeline Miller",
                    "Taylor Jenkins Reid",
                    "Emily Henry",
                    "V.E. Schwab",
                    "Sally Rooney",
                    "Colleen Hoover",
                  ].map((a) =>
                    authors.includes(a) ? null : (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAuthors([...authors, a])}
                        className="rounded-full border border-cream-300 bg-white px-3 py-1 text-xs text-ink-700 transition hover:border-rose-300 hover:bg-rose-50"
                      >
                        + {a}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              {GOALS.map((g) => {
                const selected = goal === g.value;
                return (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGoal(g.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-2xl border p-5 text-left transition-all",
                      selected
                        ? "border-rose-300 bg-rose-100 shadow-soft"
                        : "border-cream-300 bg-white/60 hover:border-rose-200"
                    )}
                  >
                    <div>
                      <p className="font-display text-lg font-semibold text-ink-900">
                        {g.label}
                      </p>
                      <p className="text-sm text-ink-500">{g.sub}</p>
                    </div>
                    {selected && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-400">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              {CURRENT_READING.map((b) => {
                const selected = reading.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      setReading(
                        selected
                          ? reading.filter((x) => x !== b.id)
                          : [...reading, b.id]
                      )
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all",
                      selected
                        ? "border-rose-300 bg-rose-100 shadow-soft"
                        : "border-cream-300 bg-white/60 hover:border-rose-200"
                    )}
                  >
                    <div>
                      <p className="font-display text-base font-semibold text-ink-900">
                        {b.title}
                      </p>
                      <p className="text-sm text-ink-500">{b.author}</p>
                    </div>
                    {selected ? (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-400">
                        <Check className="h-3.5 w-3.5 text-white" />
                      </div>
                    ) : (
                      <div className="h-7 w-7 rounded-full border-2 border-cream-300" />
                    )}
                  </button>
                );
              })}
              <p className="text-center text-sm text-ink-400">
                You can add more later from your library
              </p>
            </div>
          )}

          {step === 5 && (
            <div className="rounded-bloom border border-cream-200/60 bg-white/70 p-6 shadow-soft">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sage-200 to-sage-300 text-sage-700">
                <Smartphone className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-ink-900">
                Connect your Kindle
              </h3>
              <p className="mt-1 text-sm text-ink-600">
                Bring your reading history, progress, and notes into BookBloom.
              </p>
              <div className="my-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <strong>Demo mode:</strong> A real Kindle API integration
                requires Amazon&apos;s official partnership. For this MVP, we&apos;ll
                import a sample Kindle library to show how it works.
              </div>
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-sage-300 to-sage-400 font-semibold text-sage-800 shadow-soft transition hover:scale-[1.01] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Import sample Kindle library"
                )}
              </button>
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="mt-2 h-10 w-full text-sm text-ink-500 hover:text-ink-900 disabled:opacity-50"
              >
                Skip this step
              </button>
            </div>
          )}
        </div>

        {/* Nav */}
        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={back}
            disabled={step === 1 || saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium text-ink-600 transition hover:bg-cream-200/60 disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="button"
            onClick={next}
            disabled={saving}
            className="group inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 px-6 text-sm font-semibold text-white shadow-bloom transition-all hover:scale-[1.02] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : step === STEPS.length ? (
              "Enter BookBloom"
            ) : (
              "Continue"
            )}
            {!saving && (
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
