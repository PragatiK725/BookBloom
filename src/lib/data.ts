import type {
  Book,
  BookClub,
  Discussion,
  DiscussionReply,
  LearnedWord,
  Note,
  Quote,
  ReadingActivity,
  TrendingBook,
  User,
  UserBook,
} from "./types";

// Curated book covers (public CDN, no auth required)
const cover = (id: string | number) =>
  typeof id === "number" || /^\d+$/.test(String(id))
    ? `https://covers.openlibrary.org/b/id/${id}-L.jpg`
    : `https://covers.openlibrary.org/b/olid/${id}-L.jpg`;

export const BOOKS: Book[] = [
  {
    id: "b1",
    externalId: "OL17860578W",
    title: "The Midnight Library",
    author: "Matt Haig",
    description:
      "Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. A dazzling novel about regrets, hopes and second chances.",
    coverUrl: cover("OL17860578M"),
    genres: ["Fiction", "Fantasy", "Contemporary"],
    pageCount: 304,
    publishedDate: "2020-08-13",
    rating: 4.2,
    moods: ["Thought-provoking", "Cozy"],
  },
  {
    id: "b2",
    externalId: "OL27455653W",
    title: "Project Hail Mary",
    author: "Andy Weir",
    description:
      "A lone astronaut must save the earth from disaster in this incredible new science-based thriller from the #1 New York Times bestselling author of The Martian.",
    coverUrl: cover("OL27455653M"),
    genres: ["Sci-Fi", "Fiction", "Adventure"],
    pageCount: 496,
    publishedDate: "2021-05-04",
    rating: 4.6,
    moods: ["Adventurous", "Funny"],
  },
  {
    id: "b3",
    externalId: "OL17286628W",
    title: "The Seven Husbands of Evelyn Hugo",
    author: "Taylor Jenkins Reid",
    description:
      "Aging and reclusive Hollywood movie icon Evelyn Hugo is finally ready to tell the truth about her glamorous and scandalous life.",
    coverUrl: cover("8354226"),
    genres: ["Fiction", "Romance", "Historical Fiction"],
    pageCount: 400,
    publishedDate: "2017-06-13",
    rating: 4.5,
    moods: ["Romantic", "Emotional"],
  },
  {
    id: "b4",
    externalId: "OL26375830W",
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    description:
      "From her place in the store, Klara, an Artificial Friend with outstanding observational qualities, watches carefully the behavior of those who come in to browse.",
    coverUrl: cover("10648686"),
    genres: ["Sci-Fi", "Fiction", "Literary"],
    pageCount: 320,
    publishedDate: "2021-03-02",
    rating: 4.1,
    moods: ["Thought-provoking", "Emotional"],
  },
  {
    id: "b5",
    externalId: "OL19884170W",
    title: "The Silent Patient",
    author: "Alex Michaelides",
    description:
      "Alicia Berenson's life is seemingly perfect. A famous painter married to an in-demand fashion photographer, she lives in a grand house in a desirable London neighborhood.",
    coverUrl: cover("9407338"),
    genres: ["Mystery", "Thriller", "Fiction"],
    pageCount: 336,
    publishedDate: "2019-02-05",
    rating: 4.4,
    moods: ["Dark", "Thought-provoking"],
  },
  {
    id: "b6",
    externalId: "OL27448816W",
    title: "People We Meet on Vacation",
    author: "Emily Henry",
    description:
      "Two best friends. Ten summer trips. One last chance to fall in love. Poppy and Alex have been best friends forever.",
    coverUrl: cover("OL27448816M"),
    genres: ["Romance", "Fiction", "Contemporary"],
    pageCount: 384,
    publishedDate: "2021-05-11",
    rating: 4.3,
    moods: ["Romantic", "Funny"],
  },
  {
    id: "b7",
    externalId: "OL32161293W",
    title: "Tomorrow, and Tomorrow, and Tomorrow",
    author: "Gabrielle Zevin",
    description:
      "On a bitter-cold day, in the December of his junior year at Harvard, Sam Masur exits a subway car and sees, amid the hordes, Sadie Green.",
    coverUrl: cover("12859975"),
    genres: ["Fiction", "Literary", "Contemporary"],
    pageCount: 416,
    publishedDate: "2022-07-05",
    rating: 4.4,
    moods: ["Emotional", "Inspirational"],
  },
  {
    id: "b8",
    externalId: "OL19961975W",
    title: "The Invisible Life of Addie LaRue",
    author: "V.E. Schwab",
    description:
      "A life no one will remember. A story you will never forget. France, 1714: in a moment of desperation, a young woman makes a Faustian bargain.",
    coverUrl: cover("OL19961975M"),
    genres: ["Fantasy", "Romance", "Historical Fiction"],
    pageCount: 448,
    publishedDate: "2020-10-06",
    rating: 4.5,
    moods: ["Romantic", "Dark"],
  },
  {
    id: "b9",
    externalId: "OL24347510W",
    title: "Mexican Gothic",
    author: "Silvia Moreno-Garcia",
    description:
      "The acclaimed author of Gods of Jade and Shadow returns with a dark fairy tale set in glamorous 1950s Mexico.",
    coverUrl: cover("OL24347510M"),
    genres: ["Horror", "Mystery", "Historical Fiction"],
    pageCount: 320,
    publishedDate: "2020-06-30",
    rating: 4.0,
    moods: ["Dark", "Adventurous"],
  },
  {
    id: "b10",
    externalId: "OL17860515W",
    title: "Where the Crawdads Sing",
    author: "Delia Owens",
    description:
      "For years, rumors of the 'Marsh Girl' haunted Barkley Cove, a quiet fishing village on the North Carolina coast.",
    coverUrl: cover("OL17860515M"),
    genres: ["Mystery", "Fiction", "Romance"],
    pageCount: 384,
    publishedDate: "2018-08-14",
    rating: 4.6,
    moods: ["Emotional", "Cozy"],
  },
  {
    id: "b11",
    externalId: "OL28220745W",
    title: "Atomic Habits",
    author: "James Clear",
    description:
      "An Easy & Proven Way to Build Good Habits & Break Bad Ones. No matter your goals, Atomic Habits offers a proven framework for improving every day.",
    coverUrl: cover("OL28220745M"),
    genres: ["Self-help", "Non-fiction", "Productivity"],
    pageCount: 320,
    publishedDate: "2018-10-16",
    rating: 4.7,
    moods: ["Inspirational", "Thought-provoking"],
  },
  {
    id: "b12",
    externalId: "OL26132874W",
    title: "The Vanishing Half",
    author: "Brit Bennett",
    description:
      "The Vignes twin sisters will always be identical. But after growing up together, their adult lives are profoundly different.",
    coverUrl: cover("OL26132874M"),
    genres: ["Fiction", "Historical Fiction", "Literary"],
    pageCount: 352,
    publishedDate: "2020-06-02",
    rating: 4.3,
    moods: ["Emotional", "Thought-provoking"],
  },
  {
    id: "b13",
    externalId: "OL17801150W",
    title: "Pachinko",
    author: "Min Jin Lee",
    description:
      "A sweeping saga of four generations of a Korean family forging an unforgettable story of love, sacrifice, and ambition.",
    coverUrl: cover("8044605"),
    genres: ["Historical Fiction", "Literary", "Fiction"],
    pageCount: 496,
    publishedDate: "2017-02-07",
    rating: 4.5,
    moods: ["Emotional", "Inspirational"],
  },
  {
    id: "b14",
    externalId: "OL24347506W",
    title: "Beach Read",
    author: "Emily Henry",
    description:
      "Two rival writers attempt to swap genres to beat writer's block, and end up falling for each other in the process.",
    coverUrl: cover("OL24347506M"),
    genres: ["Romance", "Fiction", "Contemporary"],
    pageCount: 368,
    publishedDate: "2020-05-19",
    rating: 4.2,
    moods: ["Romantic", "Funny"],
  },
  {
    id: "b15",
    externalId: "OL21137634W",
    title: "The Song of Achilles",
    author: "Madeline Miller",
    description:
      "Greece in the age of heroes. Patroclus, an awkward young prince, has been exiled to the kingdom of Phthia to be raised in the shadow of King Peleus and his golden son, Achilles.",
    coverUrl: cover("7098465"),
    genres: ["Historical Fiction", "Romance", "Fantasy"],
    pageCount: 378,
    publishedDate: "2011-03-04",
    rating: 4.5,
    moods: ["Romantic", "Emotional"],
  },
  {
    id: "b16",
    externalId: "OL26275820W",
    title: "Circe",
    author: "Madeline Miller",
    description:
      "A bold and subversive retelling of the goddess's story that brilliantly reimagines the life of Circe.",
    coverUrl: cover("OL26275820M"),
    genres: ["Fantasy", "Historical Fiction", "Mythology"],
    pageCount: 400,
    publishedDate: "2018-04-10",
    rating: 4.4,
    moods: ["Adventurous", "Thought-provoking"],
  },
  {
    id: "b17",
    externalId: "OL26011587W",
    title: "Educated",
    author: "Tara Westover",
    description:
      "An unforgettable memoir about a young woman who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University.",
    coverUrl: cover("OL26011587M"),
    genres: ["Biography", "Memoir", "Non-fiction"],
    pageCount: 334,
    publishedDate: "2018-02-20",
    rating: 4.5,
    moods: ["Inspirational", "Emotional"],
  },
  {
    id: "b18",
    externalId: "OL17924620W",
    title: "The Night Circus",
    author: "Erin Morgenstern",
    description:
      "A magical competition between two young illusionists, set in an enigmatic circus that opens only at night.",
    coverUrl: cover("8773134"),
    genres: ["Fantasy", "Romance", "Fiction"],
    pageCount: 387,
    publishedDate: "2011-09-13",
    rating: 4.3,
    moods: ["Romantic", "Cozy"],
  },
  {
    id: "b19",
    externalId: "OL19955302W",
    title: "Daisy Jones & The Six",
    author: "Taylor Jenkins Reid",
    description:
      "A gripping novel about the whirlwind rise of a rock band in the 1970s and the secrets that threaten to tear them apart.",
    coverUrl: cover("8742674"),
    genres: ["Fiction", "Historical Fiction", "Romance"],
    pageCount: 368,
    publishedDate: "2019-03-05",
    rating: 4.3,
    moods: ["Emotional", "Funny"],
  },
  {
    id: "b20",
    externalId: "OL24243721W",
    title: "Normal People",
    author: "Sally Rooney",
    description:
      "A novel about the complex inner lives of two young people growing up in a small Irish town.",
    coverUrl: cover("OL24243721M"),
    genres: ["Fiction", "Romance", "Literary"],
    pageCount: 288,
    publishedDate: "2018-08-28",
    rating: 4.1,
    moods: ["Emotional", "Romantic"],
  },
];

export const CURRENT_USER: User = {
  id: "u1",
  name: "Reader",
  email: "",
  avatar: "",
  bio: "",
  favoriteGenres: ["Fiction", "Romance"],
  favoriteAuthors: [],
  readingGoal: 24,
  joinedAt: "2024-01-15",
};

export const USER_BOOKS: UserBook[] = [
  {
    id: "ub1",
    bookId: "b1",
    status: "reading",
    currentPage: 204,
    startedAt: "2026-07-20",
    isFavorite: true,
    source: "manual",
    progress: 67,
  },
  {
    id: "ub2",
    bookId: "b3",
    status: "reading",
    currentPage: 142,
    startedAt: "2026-08-01",
    isFavorite: false,
    source: "manual",
    progress: 36,
  },
  {
    id: "ub3",
    bookId: "b2",
    status: "reading",
    currentPage: 88,
    startedAt: "2026-08-12",
    isFavorite: false,
    source: "kindle",
    progress: 18,
  },
  {
    id: "ub4",
    bookId: "b4",
    status: "finished",
    currentPage: 320,
    startedAt: "2026-06-10",
    finishedAt: "2026-07-05",
    rating: 5,
    isFavorite: true,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub5",
    bookId: "b5",
    status: "finished",
    currentPage: 336,
    startedAt: "2026-05-15",
    finishedAt: "2026-06-08",
    rating: 4,
    isFavorite: false,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub6",
    bookId: "b6",
    status: "finished",
    currentPage: 384,
    startedAt: "2026-04-02",
    finishedAt: "2026-05-10",
    rating: 5,
    isFavorite: true,
    source: "kindle",
    progress: 100,
  },
  {
    id: "ub7",
    bookId: "b7",
    status: "finished",
    currentPage: 416,
    startedAt: "2026-03-01",
    finishedAt: "2026-04-01",
    rating: 5,
    isFavorite: true,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub8",
    bookId: "b8",
    status: "finished",
    currentPage: 448,
    startedAt: "2026-01-15",
    finishedAt: "2026-02-22",
    rating: 5,
    isFavorite: true,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub9",
    bookId: "b9",
    status: "finished",
    currentPage: 320,
    startedAt: "2025-12-01",
    finishedAt: "2026-01-10",
    rating: 4,
    isFavorite: false,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub10",
    bookId: "b10",
    status: "finished",
    currentPage: 384,
    startedAt: "2025-10-12",
    finishedAt: "2025-11-20",
    rating: 5,
    isFavorite: true,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub11",
    bookId: "b11",
    status: "finished",
    currentPage: 320,
    startedAt: "2025-09-01",
    finishedAt: "2025-10-05",
    rating: 5,
    isFavorite: false,
    source: "kindle",
    progress: 100,
  },
  {
    id: "ub12",
    bookId: "b12",
    status: "finished",
    currentPage: 352,
    startedAt: "2025-07-15",
    finishedAt: "2025-08-22",
    rating: 4,
    isFavorite: false,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub13",
    bookId: "b13",
    status: "finished",
    currentPage: 496,
    startedAt: "2025-05-02",
    finishedAt: "2025-07-10",
    rating: 5,
    isFavorite: true,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub14",
    bookId: "b14",
    status: "want",
    currentPage: 0,
    isFavorite: false,
    source: "manual",
    progress: 0,
  },
  {
    id: "ub15",
    bookId: "b15",
    status: "want",
    currentPage: 0,
    isFavorite: true,
    source: "manual",
    progress: 0,
  },
  {
    id: "ub16",
    bookId: "b16",
    status: "want",
    currentPage: 0,
    isFavorite: true,
    source: "manual",
    progress: 0,
  },
  {
    id: "ub17",
    bookId: "b17",
    status: "want",
    currentPage: 0,
    isFavorite: false,
    source: "kindle",
    progress: 0,
  },
  {
    id: "ub18",
    bookId: "b18",
    status: "want",
    currentPage: 0,
    isFavorite: false,
    source: "manual",
    progress: 0,
  },
  {
    id: "ub19",
    bookId: "b20",
    status: "finished",
    currentPage: 288,
    startedAt: "2025-04-10",
    finishedAt: "2025-05-12",
    rating: 4,
    isFavorite: false,
    source: "manual",
    progress: 100,
  },
  {
    id: "ub20",
    bookId: "b19",
    status: "finished",
    currentPage: 368,
    startedAt: "2025-02-15",
    finishedAt: "2025-03-28",
    rating: 5,
    isFavorite: true,
    source: "kindle",
    progress: 100,
  },
];

export const NOTES: Note[] = [
  {
    id: "n1",
    bookId: "b1",
    content:
      "The idea that we are made of possibilities, not fixed choices, is so freeing. 'Never underestimate the big importance of small things.'",
    category: "Important Idea",
    pageNumber: 84,
    isShared: true,
    createdAt: "2026-08-15T14:22:00Z",
  },
  {
    id: "n2",
    bookId: "b1",
    content:
      "Mrs. Elm is a beautiful representation of the gentle guides we all need in our lives. She listens without judgment.",
    category: "Character",
    pageNumber: 42,
    isShared: false,
    createdAt: "2026-08-12T09:15:00Z",
  },
  {
    id: "n3",
    bookId: "b3",
    content:
      "Evelyn's pragmatism and the way she weaponizes her own vulnerability is fascinating. A masterclass in character writing.",
    category: "Theme",
    pageNumber: 156,
    isShared: true,
    createdAt: "2026-08-10T19:40:00Z",
  },
  {
    id: "n4",
    bookId: "b4",
    content:
      "Klara sees the world through pure observation, which made me question how much of my own perception is built from love rather than data.",
    category: "Personal Thought",
    pageNumber: 215,
    isShared: true,
    createdAt: "2026-07-01T11:30:00Z",
  },
  {
    id: "n5",
    bookId: "b2",
    content:
      "Ryland Grace's growth from a depressed, isolated scientist to someone capable of connection is so moving.",
    category: "Character",
    pageNumber: 102,
    isShared: false,
    createdAt: "2026-08-18T22:10:00Z",
  },
  {
    id: "n6",
    bookId: "b7",
    content:
      "The way the narrative jumps through time but always circles back to creation and friendship — it's about the work, not the outcome.",
    category: "Important Idea",
    pageNumber: 312,
    isShared: true,
    createdAt: "2026-04-01T16:20:00Z",
  },
  {
    id: "n7",
    bookId: "b5",
    content:
      "The twist recontextualizes the entire narrative. The unreliable narrator trope done perfectly.",
    category: "Theme",
    isShared: false,
    createdAt: "2026-06-08T20:45:00Z",
  },
  {
    id: "n8",
    bookId: "b8",
    content:
      "Addie's curse is loneliness, not invisibility. There's a profound difference.",
    category: "Important Idea",
    pageNumber: 220,
    isShared: true,
    createdAt: "2026-02-20T13:00:00Z",
  },
];

export const QUOTES: Quote[] = [
  {
    id: "q1",
    bookId: "b1",
    text: "The only way to learn is to live.",
    theme: "Wisdom",
    pageNumber: 122,
    isShared: true,
    createdAt: "2026-08-14T10:00:00Z",
  },
  {
    id: "q2",
    bookId: "b1",
    text: "Never underestimate the big importance of small things.",
    theme: "Wisdom",
    pageNumber: 84,
    isShared: true,
    createdAt: "2026-08-13T15:00:00Z",
  },
  {
    id: "q3",
    bookId: "b3",
    text: "It's hard to be hated for something that's not your fault.",
    theme: "Courage",
    pageNumber: 87,
    isShared: true,
    createdAt: "2026-08-09T11:30:00Z",
  },
  {
    id: "q4",
    bookId: "b7",
    text: "Before Mazer invented the game, he had to invent the pieces.",
    theme: "Growth",
    pageNumber: 4,
    isShared: false,
    createdAt: "2026-04-01T09:00:00Z",
  },
  {
    id: "q5",
    bookId: "b8",
    text: "I have been a thousand different people, and I have loved every one of them.",
    theme: "Life",
    pageNumber: 410,
    isShared: true,
    createdAt: "2026-02-21T20:00:00Z",
  },
  {
    id: "q6",
    bookId: "b4",
    text: "We can choose what to see. We can choose to be kind.",
    theme: "Hope",
    pageNumber: 298,
    isShared: true,
    createdAt: "2026-07-04T17:00:00Z",
  },
  {
    id: "q7",
    bookId: "b2",
    text: "What's the point of being alive if you don't try to do things?",
    theme: "Courage",
    pageNumber: 156,
    isShared: false,
    createdAt: "2026-08-19T13:30:00Z",
  },
  {
    id: "q8",
    bookId: "b5",
    text: "You think you're free, but you'll never be free until you're free of him.",
    theme: "Loss",
    pageNumber: 320,
    isShared: false,
    createdAt: "2026-06-08T16:00:00Z",
  },
  {
    id: "q9",
    bookId: "b15",
    text: "I could recognize him by touch alone, by smell; I would know him blind.",
    theme: "Love",
    pageNumber: 132,
    isShared: true,
    createdAt: "2025-09-10T11:00:00Z",
  },
  {
    id: "q10",
    bookId: "b16",
    text: "But in a solitary life, there are rare moments when another soul dips near yours.",
    theme: "Friendship",
    pageNumber: 230,
    isShared: false,
    createdAt: "2025-11-22T19:00:00Z",
  },
];

export const LEARNED_WORDS: LearnedWord[] = [
  {
    id: "w1",
    word: "melancholy",
    simpleMeaning: "A quiet, lingering sadness.",
    contextualMeaning:
      "Used here to describe the gentle sorrow of leaving behind everything you know.",
    example: "The empty house filled her with a deep melancholy.",
    synonyms: ["Sadness", "Sorrow", "Wistfulness"],
    bookId: "b1",
    createdAt: "2026-08-15T10:00:00Z",
  },
  {
    id: "w2",
    word: "ephemeral",
    simpleMeaning: "Lasting for a very short time.",
    contextualMeaning:
      "Captures the fleeting nature of the moments we often try hardest to hold.",
    example: "Beauty is ephemeral; it lives only in the moment.",
    synonyms: ["Fleeting", "Transient", "Brief"],
    bookId: "b3",
    createdAt: "2026-08-11T14:00:00Z",
  },
  {
    id: "w3",
    word: "ineffable",
    simpleMeaning: "Too great to be expressed in words.",
    contextualMeaning:
      "Conveys the deep, inexpressible emotion of being truly seen by another person.",
    example: "The joy on her face was ineffable.",
    synonyms: ["Indescribable", "Unspeakable", "Unutterable"],
    bookId: "b8",
    createdAt: "2026-02-22T18:00:00Z",
  },
  {
    id: "w4",
    word: "sonder",
    simpleMeaning:
      "The realization that each random passerby is living a life as vivid and complex as your own.",
    contextualMeaning:
      "A perfect word for the moment Klara watches strangers in the plaza.",
    example: "Walking through the city, I was hit with sudden sonder.",
    synonyms: ["Awareness", "Empathy", "Recognition"],
    bookId: "b4",
    createdAt: "2026-07-02T20:00:00Z",
  },
  {
    id: "w5",
    word: "petrichor",
    simpleMeaning: "The earthy scent produced when rain falls on dry soil.",
    contextualMeaning:
      "Brings the entire mood of a post-storm world to the reader in a single word.",
    example: "The petrichor after the long drought was intoxicating.",
    synonyms: ["Earth-scent", "Rain-smell"],
    bookId: "b10",
    createdAt: "2025-11-12T16:30:00Z",
  },
  {
    id: "w6",
    word: "ebullient",
    simpleMeaning: "Cheerful and full of energy.",
    contextualMeaning:
      "Describes the irrepressible joy of a character who refuses to be dimmed by the world.",
    example: "Her ebullient personality lit up every room.",
    synonyms: ["Exuberant", "Buoyant", "Effervescent"],
    createdAt: "2026-05-20T11:00:00Z",
  },
];

export const CLUBS: BookClub[] = [
  {
    id: "c1",
    name: "Romance Bloom Club",
    description:
      "For readers who believe in slow burn, second chances, and characters worth rooting for. We meet weekly to discuss our current beach read.",
    coverUrl:
      "https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80",
    creatorId: "u1",
    currentBookId: "b3",
    memberCount: 1248,
    privacy: "public",
    category: "Romance",
    createdAt: "2025-06-12",
  },
  {
    id: "c2",
    name: "Fantasy Realms",
    description:
      "Dragons, magic systems, and the kind of worldbuilding that makes you forget to eat. All fantasy lovers welcome.",
    coverUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80",
    creatorId: "u2",
    currentBookId: "b16",
    memberCount: 874,
    privacy: "public",
    category: "Fantasy",
    createdAt: "2024-11-03",
  },
  {
    id: "c3",
    name: "Quiet Pages",
    description:
      "For lovers of literary fiction and slow books. We read deliberately, savor chapters, and share what lingered.",
    coverUrl:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
    creatorId: "u3",
    currentBookId: "b20",
    memberCount: 532,
    privacy: "public",
    category: "Literary",
    createdAt: "2025-02-20",
  },
  {
    id: "c4",
    name: "Mystery & Thrillers",
    description:
      "Plot twists, unreliable narrators, and white-knuckle suspense. We meet monthly and try not to spoil anything.",
    coverUrl:
      "https://images.unsplash.com/photo-1531901599143-df5010ab9438?w=800&q=80",
    creatorId: "u4",
    currentBookId: "b5",
    memberCount: 1091,
    privacy: "public",
    category: "Mystery",
    createdAt: "2024-09-08",
  },
  {
    id: "c5",
    name: "Self-Improvement Garden",
    description:
      "Books that change how you think, work, and live. Reading together to grow together.",
    coverUrl:
      "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&q=80",
    creatorId: "u5",
    currentBookId: "b11",
    memberCount: 2187,
    privacy: "public",
    category: "Self-help",
    createdAt: "2024-04-19",
  },
  {
    id: "c6",
    name: "Cozy Mystery Corner",
    description:
      "Cups of tea, warm blankets, and the gentlest murders. Cozy mysteries only.",
    coverUrl:
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80",
    creatorId: "u6",
    currentBookId: "b9",
    memberCount: 412,
    privacy: "public",
    category: "Cozy",
    createdAt: "2025-08-04",
  },
];

export const DISCUSSIONS: Discussion[] = [
  {
    id: "d1",
    clubId: "c1",
    userId: "u2",
    userName: "Mira Patel",
    userAvatar: "",
    title: "Did you agree with Evelyn's decision in chapter 12?",
    content:
      "I keep going back and forth. She made a calculated choice but at what cost to herself? Curious to hear other perspectives.",
    replies: 24,
    likes: 47,
    createdAt: "2026-08-18T10:00:00Z",
  },
  {
    id: "d2",
    clubId: "c1",
    userId: "u1",
    userName: "Reader",
    userAvatar: "",
    title: "The most heartbreaking line in the book — go!",
    content:
      "Mine is 'It's hard to be hated for something that's not your fault.' That one hit different.",
    replies: 38,
    likes: 92,
    createdAt: "2026-08-15T14:30:00Z",
  },
  {
    id: "d3",
    clubId: "c2",
    userId: "u3",
    userName: "Theo Lin",
    userAvatar: "",
    title: "How does Circe's voice change across the novel?",
    content:
      "Madeline Miller does this incredible thing where Circe goes from observing others to demanding to be seen. Re-read the first chapter after the last — it's striking.",
    replies: 16,
    likes: 31,
    createdAt: "2026-08-12T09:00:00Z",
  },
  {
    id: "d4",
    clubId: "c4",
    userId: "u4",
    userName: "Jonas Cole",
    userAvatar: "",
    title: "SPOILER: The twist still doesn't make sense to me",
    content:
      "I get the reveal but the diary feels like a convenient device. Anyone else struggle with it?",
    replies: 42,
    likes: 58,
    createdAt: "2026-08-10T20:00:00Z",
  },
  {
    id: "d5",
    clubId: "c3",
    userId: "u5",
    userName: "Saoirse Whelan",
    userAvatar: "",
    title: "Why is Normal People so polarizing?",
    content:
      "Some people in the Goodreads reviews are brutal. I think Rooney is capturing a specific kind of love that not everyone has lived.",
    replies: 28,
    likes: 64,
    createdAt: "2026-08-08T16:00:00Z",
  },
];

export const REPLIES: DiscussionReply[] = [
  {
    id: "r1",
    discussionId: "d1",
    userId: "u1",
    userName: "Reader",
    userAvatar: "",
    content:
      "I think she was the only one who ever had the strength to make it. The cost made her more Evelyn Hugo, not less.",
    createdAt: "2026-08-18T11:30:00Z",
  },
  {
    id: "r2",
    discussionId: "d1",
    userId: "u3",
    userName: "Theo Lin",
    userAvatar: "",
    content: "Agreed. It wasn't a clean decision but it was a true one.",
    createdAt: "2026-08-18T13:00:00Z",
  },
];

export const TRENDING: TrendingBook[] = [
  {
    bookId: "b7",
    trendScore: 98,
    week: "2026-W33",
    source: "BookTok",
    mentions: 12400,
    pickOfWeek: true,
  },
  {
    bookId: "b3",
    trendScore: 95,
    week: "2026-W33",
    source: "Bookstagram",
    mentions: 11200,
  },
  {
    bookId: "b1",
    trendScore: 92,
    week: "2026-W33",
    source: "Bookstagram",
    mentions: 9800,
  },
  {
    bookId: "b15",
    trendScore: 89,
    week: "2026-W33",
    source: "BookTok",
    mentions: 8900,
  },
  {
    bookId: "b2",
    trendScore: 86,
    week: "2026-W33",
    source: "Reddit r/books",
    mentions: 7600,
  },
  {
    bookId: "b8",
    trendScore: 84,
    week: "2026-W33",
    source: "Bookstagram",
    mentions: 6900,
  },
  {
    bookId: "b14",
    trendScore: 81,
    week: "2026-W33",
    source: "BookTok",
    mentions: 6100,
  },
  {
    bookId: "b6",
    trendScore: 78,
    week: "2026-W33",
    source: "Bookstagram",
    mentions: 5400,
  },
  {
    bookId: "b16",
    trendScore: 75,
    week: "2026-W33",
    source: "Reddit r/Fantasy",
    mentions: 4900,
  },
  {
    bookId: "b10",
    trendScore: 72,
    week: "2026-W33",
    source: "Bookstagram",
    mentions: 4200,
  },
];

export const READING_ACTIVITY: ReadingActivity[] = (() => {
  const out: ReadingActivity[] = [];
  const start = new Date("2025-01-01");
  const today = new Date("2026-08-23");
  const bookIds = ["b4", "b5", "b6", "b7", "b8", "b9", "b10", "b11", "b12", "b13"];
  for (
    let d = new Date(start);
    d <= today;
    d.setDate(d.getDate() + 1)
  ) {
    // 70% chance of reading, with weekend boost
    const dow = d.getDay();
    const weekendBoost = dow === 0 || dow === 6 ? 0.15 : 0;
    if (Math.random() < 0.7 + weekendBoost) {
      out.push({
        id: `act-${d.toISOString().slice(0, 10)}`,
        bookId: bookIds[Math.floor(Math.random() * bookIds.length)],
        pagesRead: Math.floor(Math.random() * 60) + 10,
        date: d.toISOString().slice(0, 10),
      });
    }
  }
  return out;
})();

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up, night owl";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

// Helper functions
export function getBookById(id: string): Book | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function getUserBookByBookId(bookId: string): UserBook | undefined {
  return USER_BOOKS.find((ub) => ub.bookId === bookId);
}

export function getUserBooksByStatus(status: UserBook["status"]): UserBook[] {
  return USER_BOOKS.filter((ub) => ub.status === status);
}

export function getNotesForBook(bookId: string): Note[] {
  return NOTES.filter((n) => n.bookId === bookId);
}

export function getQuotesForBook(bookId: string): Quote[] {
  return QUOTES.filter((q) => q.bookId === bookId);
}

export function getTrendingBooks(): { book: Book; trending: TrendingBook }[] {
  return TRENDING.map((t) => ({
    book: getBookById(t.bookId)!,
    trending: t,
  })).filter((b) => b.book);
}

export function getRecommendations(): Book[] {
  const finished = USER_BOOKS.filter((ub) => ub.status === "finished").map(
    (ub) => ub.bookId
  );
  const reading = USER_BOOKS.filter((ub) => ub.status === "reading").map(
    (ub) => ub.bookId
  );
  const want = USER_BOOKS.filter((ub) => ub.status === "want").map(
    (ub) => ub.bookId
  );
  const exclude = new Set([...finished, ...reading, ...want]);
  // Match by favorite genres first
  const recommended = BOOKS.filter((b) =>
    b.genres.some((g) => CURRENT_USER.favoriteGenres.includes(g))
  )
    .filter((b) => !exclude.has(b.id))
    .slice(0, 6);
  if (recommended.length < 6) {
    const extras = BOOKS.filter(
      (b) => !exclude.has(b.id) && !recommended.includes(b)
    ).slice(0, 6 - recommended.length);
    return [...recommended, ...extras];
  }
  return recommended;
}

export function getGenres(): string[] {
  const all = new Set<string>();
  BOOKS.forEach((b) => b.genres.forEach((g) => all.add(g)));
  return Array.from(all).sort();
}

export function getMoods(): string[] {
  return [
    "Cozy",
    "Emotional",
    "Adventurous",
    "Thought-provoking",
    "Romantic",
    "Dark",
    "Funny",
    "Inspirational",
  ];
}

export function getReadingStats() {
  const finished = USER_BOOKS.filter((ub) => ub.status === "finished");
  const reading = USER_BOOKS.filter((ub) => ub.status === "reading");
  const totalPages = finished.reduce(
    (sum, ub) => sum + (getBookById(ub.bookId)?.pageCount || 0),
    0
  );
  const pagesRead = reading.reduce((sum, ub) => sum + ub.currentPage, 0);
  return {
    booksRead: finished.length,
    pagesRead: totalPages + pagesRead,
    currentlyReading: reading.length,
    goal: CURRENT_USER.readingGoal,
    favoriteCount: USER_BOOKS.filter((ub) => ub.isFavorite).length,
  };
}

export function getMonthlyReading() {
  const map: Record<string, { books: number; pages: number }> = {};
  READING_ACTIVITY.forEach((a) => {
    const month = a.date.slice(0, 7);
    if (!map[month]) map[month] = { books: 0, pages: 0 };
    map[month].pages += a.pagesRead;
  });
  // Estimate books per month
  Object.keys(map).forEach((m) => {
    map[m].books = Math.round(map[m].pages / 280);
  });
  return Object.entries(map)
    .map(([month, v]) => ({ month, ...v }))
    .slice(-12);
}

export function getStreakDays(): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    if (READING_ACTIVITY.find((a) => a.date === dateStr)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function getGenreDistribution() {
  const counts: Record<string, number> = {};
  USER_BOOKS.filter((ub) => ub.status === "finished").forEach((ub) => {
    const book = getBookById(ub.bookId);
    book?.genres.forEach((g) => {
      counts[g] = (counts[g] || 0) + 1;
    });
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export function getTopAuthors() {
  const counts: Record<string, number> = {};
  USER_BOOKS.filter((ub) => ub.status === "finished").forEach((ub) => {
    const book = getBookById(ub.bookId);
    if (book) {
      counts[book.author] = (counts[book.author] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}
