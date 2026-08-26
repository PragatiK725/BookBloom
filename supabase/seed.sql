-- BOOKBLOOM SEED DATA
-- Curated books, public clubs, trending books, and initial catalog

-- 1. Insert Initial Books Catalog
INSERT INTO public.books (id, external_id, title, author, description, cover_url, isbn, genre, genres, moods, page_count, published_date, rating)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'OL17860578W',
    'The Midnight Library',
    'Matt Haig',
    'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. A dazzling novel about regrets, hopes and second chances.',
    'https://covers.openlibrary.org/b/olid/OL17860578M-L.jpg',
    '9780525559474',
    'Fiction',
    ARRAY['Fiction', 'Fantasy', 'Contemporary'],
    ARRAY['Thought-provoking', 'Cozy'],
    304,
    '2020-08-13',
    4.2
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'OL27455653W',
    'Project Hail Mary',
    'Andy Weir',
    'A lone astronaut must save the earth from disaster in this incredible science-based thriller from the #1 New York Times bestselling author of The Martian.',
    'https://covers.openlibrary.org/b/olid/OL27455653M-L.jpg',
    '9780593135204',
    'Sci-Fi',
    ARRAY['Sci-Fi', 'Fiction', 'Adventure'],
    ARRAY['Adventurous', 'Funny'],
    496,
    '2021-05-04',
    4.6
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'OL17286628W',
    'The Seven Husbands of Evelyn Hugo',
    'Taylor Jenkins Reid',
    'Aging and reclusive Hollywood movie icon Evelyn Hugo is finally ready to tell the truth about her glamorous and scandalous life.',
    'https://covers.openlibrary.org/b/olid/OL17286628M-L.jpg',
    '9781501161933',
    'Fiction',
    ARRAY['Fiction', 'Romance', 'Historical Fiction'],
    ARRAY['Romantic', 'Emotional'],
    400,
    '2017-06-13',
    4.5
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'OL26375830W',
    'Klara and the Sun',
    'Kazuo Ishiguro',
    'From her place in the store, Klara, an Artificial Friend with outstanding observational qualities, watches carefully the behavior of those who come in to browse.',
    'https://covers.openlibrary.org/b/olid/OL26375830M-L.jpg',
    '9780593318171',
    'Sci-Fi',
    ARRAY['Sci-Fi', 'Fiction', 'Literary'],
    ARRAY['Thought-provoking', 'Emotional'],
    320,
    '2021-03-02',
    4.1
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'OL19884170W',
    'The Silent Patient',
    'Alex Michaelides',
    'Alicia Berenson’s life is seemingly perfect. A famous painter married to an in-demand fashion photographer, she lives in a grand house in a desirable London neighborhood.',
    'https://covers.openlibrary.org/b/olid/OL19884170M-L.jpg',
    '9781250301696',
    'Mystery',
    ARRAY['Mystery', 'Thriller', 'Fiction'],
    ARRAY['Dark', 'Thought-provoking'],
    336,
    '2019-02-05',
    4.4
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'OL27448816W',
    'People We Meet on Vacation',
    'Emily Henry',
    'Two best friends. Ten summer trips. One last chance to fall in love. Poppy and Alex have been best friends forever.',
    'https://covers.openlibrary.org/b/olid/OL27448816M-L.jpg',
    '9781984806758',
    'Romance',
    ARRAY['Romance', 'Fiction', 'Contemporary'],
    ARRAY['Romantic', 'Funny'],
    384,
    '2021-05-11',
    4.3
  ),
  (
    '00000000-0000-0000-0000-000000000007',
    'OL32161293W',
    'Tomorrow, and Tomorrow, and Tomorrow',
    'Gabrielle Zevin',
    'On a bitter-cold day, in the December of his junior year at Harvard, Sam Masur exits a subway car and sees, amid the hordes, Sadie Green.',
    'https://covers.openlibrary.org/b/olid/OL32161293M-L.jpg',
    '9780593321201',
    'Fiction',
    ARRAY['Fiction', 'Literary', 'Contemporary'],
    ARRAY['Emotional', 'Inspirational'],
    416,
    '2022-07-05',
    4.4
  ),
  (
    '00000000-0000-0000-0000-000000000008',
    'OL19961975W',
    'The Invisible Life of Addie LaRue',
    'V.E. Schwab',
    'A life no one will remember. A story you will never forget. France, 1714: in a moment of desperation, a young woman makes a Faustian bargain.',
    'https://covers.openlibrary.org/b/olid/OL19961975M-L.jpg',
    '9780765387561',
    'Fantasy',
    ARRAY['Fantasy', 'Romance', 'Historical Fiction'],
    ARRAY['Romantic', 'Dark'],
    448,
    '2020-10-06',
    4.5
  ),
  (
    '00000000-0000-0000-0000-000000000009',
    'OL24347510W',
    'Mexican Gothic',
    'Silvia Moreno-Garcia',
    'The acclaimed author of Gods of Jade and Shadow returns with a dark fairy tale set in glamorous 1950s Mexico.',
    'https://covers.openlibrary.org/b/olid/OL24347510M-L.jpg',
    '9780525620785',
    'Horror',
    ARRAY['Horror', 'Mystery', 'Historical Fiction'],
    ARRAY['Dark', 'Adventurous'],
    320,
    '2020-06-30',
    4.0
  ),
  (
    '00000000-0000-0000-0000-000000000010',
    'OL17860515W',
    'Where the Crawdads Sing',
    'Delia Owens',
    'For years, rumors of the Marsh Girl haunted Barkley Cove, a quiet fishing village on the North Carolina coast.',
    'https://covers.openlibrary.org/b/olid/OL17860515M-L.jpg',
    '9780735219090',
    'Mystery',
    ARRAY['Mystery', 'Fiction', 'Romance'],
    ARRAY['Emotional', 'Cozy'],
    384,
    '2018-08-14',
    4.6
  ),
  (
    '00000000-0000-0000-0000-000000000011',
    'OL28220745W',
    'Atomic Habits',
    'James Clear',
    'An Easy & Proven Way to Build Good Habits & Break Bad Ones. No matter your goals, Atomic Habits offers a proven framework for improving every day.',
    'https://covers.openlibrary.org/b/olid/OL28220745M-L.jpg',
    '9780735211292',
    'Self-help',
    ARRAY['Self-help', 'Non-fiction', 'Productivity'],
    ARRAY['Inspirational', 'Thought-provoking'],
    320,
    '2018-10-16',
    4.7
  ),
  (
    '00000000-0000-0000-0000-000000000012',
    'OL21137634W',
    'The Song of Achilles',
    'Madeline Miller',
    'Greece in the age of heroes. Patroclus, an awkward young prince, has been exiled to the kingdom of Phthia to be raised in the shadow of King Peleus and his golden son, Achilles.',
    'https://covers.openlibrary.org/b/olid/OL21137634M-L.jpg',
    '9780062060624',
    'Historical Fiction',
    ARRAY['Historical Fiction', 'Romance', 'Fantasy'],
    ARRAY['Romantic', 'Emotional'],
    378,
    '2011-03-04',
    4.5
  )
ON CONFLICT (external_id) DO NOTHING;

-- 2. Insert Curated Trending Books
INSERT INTO public.trending_books (id, book_id, trend_score, week, source, mentions, pick_of_week)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000007',
    98,
    '2026-W34',
    'BookTok',
    12400,
    true
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000003',
    95,
    '2026-W34',
    'Bookstagram',
    11200,
    false
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    92,
    '2026-W34',
    'Bookstagram',
    9800,
    false
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000012',
    89,
    '2026-W34',
    'BookTok',
    8900,
    false
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    '00000000-0000-0000-0000-000000000002',
    86,
    '2026-W34',
    'Reddit r/books',
    7600,
    false
  )
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Public Book Clubs
INSERT INTO public.book_clubs (id, name, description, cover_url, current_book_id, privacy, category)
VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'Romance Bloom Club',
    'For readers who believe in slow burn, second chances, and characters worth rooting for. We meet weekly to discuss our current beach read.',
    'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80',
    '00000000-0000-0000-0000-000000000003',
    'public',
    'Romance'
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'Fantasy Realms',
    'Dragons, magic systems, and the kind of worldbuilding that makes you forget to eat. All fantasy lovers welcome.',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
    '00000000-0000-0000-0000-000000000008',
    'public',
    'Fantasy'
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'Quiet Pages',
    'For lovers of literary fiction and slow books. We read deliberately, savor chapters, and share what lingered.',
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80',
    '00000000-0000-0000-0000-000000000004',
    'public',
    'Literary'
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    'Mystery & Thrillers',
    'Plot twists, unreliable narrators, and white-knuckle suspense. We meet monthly and try not to spoil anything.',
    'https://images.unsplash.com/photo-1531901599143-df5010ab9438?w=800&q=80',
    '00000000-0000-0000-0000-000000000005',
    'public',
    'Mystery'
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    'Self-Improvement Garden',
    'Books that change how you think, work, and live. Reading together to grow together.',
    'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&q=80',
    '00000000-0000-0000-0000-000000000011',
    'public',
    'Self-help'
  )
ON CONFLICT (id) DO NOTHING;
