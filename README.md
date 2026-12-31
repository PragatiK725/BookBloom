# BookBloom — Discover. Read. Remember. Connect.

A polished, modern full-stack web application that is an AI-powered reading companion. Built with love for readers.

## Tech stack

- **Next.js 15+** (App Router, Server Components, RSC)
- **React 19** + **TypeScript**
- **Tailwind CSS** with a custom cream / rose / sage palette
- **Lucide React** for icons
- **Recharts** for analytics
- **Supabase** ready (Auth, Postgres, RLS) — works without it using a mock data layer
- **OpenAI API** ready for AI features — falls back to a built-in literary dictionary

## Quickstart

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What's included

- **Landing page** with marketing copy and feature grid
- **Auth flow** (login, signup, onboarding) — fully working
- **Home dashboard** — personalized, with reading snapshot, continue reading, trending, recommendations, and a featured quote
- **Discover** — search, mood filters, natural-language AI search
- **Book details** — recommendation reasoning, similar books, your notes & quotes
- **My Library** — 5 tabs (Currently Reading, Want to Read, Finished, Favorites, Kindle)
- **Notes** — categorized, shareable, searchable
- **Quote Vault** — themed, beautifully presented
- **AI Word Bloom** — look up any word, get a structured meaning (uses OpenAI if `OPENAI_API_KEY` is set, otherwise uses a literary dictionary)
- **Words I Learned** — your personal vocabulary
- **Bookstagram Trending** — curated trending books with "Pick of the Week"
- **Book Clubs** — discover, browse, and discuss
- **Analytics** — radial goal, area chart, pie chart, author bars, activity heatmap
- **Profile** — stats, edit, settings, **Kindle connect** (with a working demo import)
- **Notifications**

## API routes

All under `/api`:

```
/api/books/search
/api/recommendations
/api/ai/word-meaning
/api/ai/book-recommendation
/api/notes
/api/quotes
/api/trending
/api/clubs
/api/discussions
/api/analytics
/api/kindle/import
```

## Notes on the MVP

- All data is mocked in `src/lib/data.ts` so the app feels alive even without a database
- Set `OPENAI_API_KEY` to enable real AI word meanings and recommendations
- Connect Supabase by setting `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` and replacing the mock data layer with Supabase queries
- The Kindle "Connect" flow uses a simulated import (no Amazon API access without partnership) — clearly labeled as demo mode

## Project structure

```
src/
├── app/
│   ├── (app)/                 # Authenticated app layout (sidebar + bottom nav)
│   │   ├── home/
│   │   ├── discover/
│   │   ├── book/[id]/
│   │   ├── library/
│   │   ├── notes/
│   │   ├── quotes/
│   │   ├── word-bloom/
│   │   ├── trending/
│   │   ├── clubs/
│   │   ├── analytics/
│   │   ├── profile/
│   │   └── notifications/
│   ├── login/
│   ├── signup/
│   ├── onboarding/
│   ├── api/                   # API routes
│   ├── layout.tsx
│   ├── page.tsx               # Landing
│   └── globals.css
├── components/
│   ├── ui.tsx
│   ├── book-card.tsx
│   ├── nav.tsx
│   └── discover-search.tsx
└── lib/
    ├── data.ts                # Mock data
    ├── types.ts
    └── utils.ts
```

Made with 🌸 for readers.
