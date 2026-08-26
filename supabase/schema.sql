-- BOOKBLOOM DATABASE SCHEMA
-- Supabase PostgreSQL

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Reader',
  email TEXT,
  avatar_url TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. USER PREFERENCES
CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  favorite_genres TEXT[] DEFAULT ARRAY[]::TEXT[],
  favorite_authors TEXT[] DEFAULT ARRAY[]::TEXT[],
  reading_goal INTEGER NOT NULL DEFAULT 24,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_preference UNIQUE (user_id)
);

-- 3. BOOKS
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id TEXT UNIQUE,
  title TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'Unknown Author',
  description TEXT DEFAULT '',
  cover_url TEXT DEFAULT 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80',
  isbn TEXT,
  genre TEXT,
  genres TEXT[] DEFAULT ARRAY[]::TEXT[],
  moods TEXT[] DEFAULT ARRAY[]::TEXT[],
  page_count INTEGER NOT NULL DEFAULT 300,
  published_date TEXT,
  rating NUMERIC DEFAULT 4.5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. USER BOOKS (Library shelves & reading progress)
CREATE TABLE IF NOT EXISTS public.user_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'reading' CHECK (status IN ('reading', 'want', 'finished', 'favorite', 'kindle')),
  current_page INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  rating NUMERIC CHECK (rating >= 1 AND rating <= 5),
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'kindle', 'import')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, book_id)
);

-- 5. NOTES
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Personal Thought' CHECK (category IN ('Personal Thought', 'Important Idea', 'Character', 'Theme', 'General')),
  page_number INTEGER,
  is_shared BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. QUOTES
CREATE TABLE IF NOT EXISTS public.quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  quote TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'Wisdom' CHECK (theme IN ('Love', 'Hope', 'Friendship', 'Growth', 'Life', 'Courage', 'Loss', 'Wisdom')),
  page_number INTEGER,
  is_shared BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. LEARNED WORDS (Word Bloom vocabulary)
CREATE TABLE IF NOT EXISTS public.learned_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  simple_meaning TEXT NOT NULL,
  contextual_meaning TEXT,
  example TEXT,
  synonyms TEXT[] DEFAULT ARRAY[]::TEXT[],
  antonyms TEXT[] DEFAULT ARRAY[]::TEXT[],
  part_of_speech TEXT,
  book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. BOOK CLUBS
CREATE TABLE IF NOT EXISTS public.book_clubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  cover_url TEXT DEFAULT 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80',
  creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  current_book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  privacy TEXT NOT NULL DEFAULT 'public' CHECK (privacy IN ('public', 'private')),
  category TEXT NOT NULL DEFAULT 'General',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. CLUB MEMBERS
CREATE TABLE IF NOT EXISTS public.club_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID NOT NULL REFERENCES public.book_clubs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('creator', 'admin', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(club_id, user_id)
);

-- 10. DISCUSSIONS
CREATE TABLE IF NOT EXISTS public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id UUID NOT NULL REFERENCES public.book_clubs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. DISCUSSION REPLIES
CREATE TABLE IF NOT EXISTS public.discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. READING ACTIVITY
CREATE TABLE IF NOT EXISTS public.reading_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  pages_read INTEGER NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. TRENDING BOOKS
CREATE TABLE IF NOT EXISTS public.trending_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  trend_score NUMERIC NOT NULL DEFAULT 0,
  week TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Bookstagram',
  mentions INTEGER NOT NULL DEFAULT 1000,
  pick_of_week BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. KINDLE IMPORTS
CREATE TABLE IF NOT EXISTS public.kindle_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  external_book_id TEXT,
  book_id UUID REFERENCES public.books(id) ON DELETE SET NULL,
  progress NUMERIC DEFAULT 0,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'general',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TRIGGERS: Automatically create profile and preferences on Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80')
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learned_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trending_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kindle_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. Profiles RLS
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. User Preferences RLS
CREATE POLICY "Users can view own preferences" ON public.user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own preferences" ON public.user_preferences FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own preferences" ON public.user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 3. Books RLS
CREATE POLICY "Books are viewable by all authenticated users" ON public.books FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert books" ON public.books FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Service role can manage books" ON public.books FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- 4. User Books RLS
CREATE POLICY "Users can view own user_books" ON public.user_books FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own user_books" ON public.user_books FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own user_books" ON public.user_books FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own user_books" ON public.user_books FOR DELETE USING (auth.uid() = user_id);

-- 5. Notes RLS
CREATE POLICY "Users can manage own notes" ON public.notes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Shared notes are viewable by authenticated users in clubs" ON public.notes FOR SELECT USING (
  is_shared = true OR auth.uid() = user_id
);

-- 6. Quotes RLS
CREATE POLICY "Users can manage own quotes" ON public.quotes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Shared quotes are viewable by authenticated users in clubs" ON public.quotes FOR SELECT USING (
  is_shared = true OR auth.uid() = user_id
);

-- 7. Learned Words RLS
CREATE POLICY "Users can manage own learned words" ON public.learned_words FOR ALL USING (auth.uid() = user_id);

-- 8. Book Clubs RLS
CREATE POLICY "Public clubs viewable by everyone" ON public.book_clubs FOR SELECT USING (
  privacy = 'public' OR creator_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.club_members WHERE club_id = public.book_clubs.id AND user_id = auth.uid()
  )
);
CREATE POLICY "Authenticated users can create clubs" ON public.book_clubs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Club creators can update clubs" ON public.book_clubs FOR UPDATE USING (auth.uid() = creator_id);

-- 9. Club Members RLS
CREATE POLICY "Club members viewable by club participants" ON public.club_members FOR SELECT USING (true);
CREATE POLICY "Users can join clubs" ON public.club_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave clubs" ON public.club_members FOR DELETE USING (auth.uid() = user_id);

-- 10. Discussions RLS
CREATE POLICY "Discussions viewable by club members" ON public.discussions FOR SELECT USING (true);
CREATE POLICY "Club members can insert discussions" ON public.discussions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Authors can update own discussions" ON public.discussions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Authors can delete own discussions" ON public.discussions FOR DELETE USING (auth.uid() = user_id);

-- 11. Discussion Replies RLS
CREATE POLICY "Replies viewable by everyone in discussion" ON public.discussion_replies FOR SELECT USING (true);
CREATE POLICY "Authenticated users can reply" ON public.discussion_replies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Authors can delete own replies" ON public.discussion_replies FOR DELETE USING (auth.uid() = user_id);

-- 12. Reading Activity RLS
CREATE POLICY "Users can manage own reading activity" ON public.reading_activity FOR ALL USING (auth.uid() = user_id);

-- 13. Trending Books RLS
CREATE POLICY "Trending books are viewable by everyone" ON public.trending_books FOR SELECT USING (true);

-- 14. Kindle Imports RLS
CREATE POLICY "Users can manage own kindle imports" ON public.kindle_imports FOR ALL USING (auth.uid() = user_id);

-- 15. Notifications RLS
CREATE POLICY "Users can manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
