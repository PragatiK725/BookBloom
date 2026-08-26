export type Book = {
  id: string;
  externalId?: string;
  title: string;
  author: string;
  description: string;
  coverUrl: string;
  isbn?: string;
  genres: string[];
  pageCount: number;
  publishedDate: string;
  rating?: number;
  moods?: string[];
};

export type BookStatus = "reading" | "finished" | "want" | "favorite" | "kindle";

export type UserBook = {
  id: string;
  bookId: string;
  status: BookStatus;
  currentPage: number;
  startedAt?: string;
  finishedAt?: string;
  rating?: number;
  isFavorite: boolean;
  source?: "manual" | "kindle";
  progress: number;
};

export type NoteCategory =
  | "Personal Thought"
  | "Important Idea"
  | "Character"
  | "Theme"
  | "General";

export type Note = {
  id: string;
  bookId: string;
  content: string;
  category: NoteCategory;
  pageNumber?: number;
  isShared: boolean;
  createdAt: string;
};

export type QuoteTheme =
  | "Love"
  | "Hope"
  | "Friendship"
  | "Growth"
  | "Life"
  | "Courage"
  | "Loss"
  | "Wisdom";

export type Quote = {
  id: string;
  bookId: string;
  text: string;
  theme: QuoteTheme;
  pageNumber?: number;
  isShared: boolean;
  createdAt: string;
};

export type LearnedWord = {
  id: string;
  word: string;
  simpleMeaning: string;
  contextualMeaning: string;
  example: string;
  synonyms: string[];
  antonyms?: string[];
  partOfSpeech?: string;
  bookId?: string;
  createdAt: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  favoriteGenres: string[];
  favoriteAuthors: string[];
  readingGoal: number;
  joinedAt: string;
};

export type BookClub = {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  creatorId: string;
  currentBookId?: string;
  memberCount: number;
  privacy: "public" | "private";
  category: string;
  createdAt: string;
};

export type Discussion = {
  id: string;
  clubId?: string;
  bookId?: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  author?: string;
  avatarUrl?: string;
  title: string;
  content: string;
  isSpoiler?: boolean;
  replies?: number | DiscussionReply[];
  likes?: number;
  createdAt: string;
};

export type DiscussionReply = {
  id: string;
  discussionId: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  author?: string;
  avatarUrl?: string;
  content: string;
  likes?: number;
  createdAt: string;
};

export type TrendingBook = {
  bookId: string;
  trendScore: number;
  week: string;
  source: string;
  mentions: number;
  pickOfWeek?: boolean;
};

export type ReadingActivity = {
  id: string;
  bookId: string;
  pagesRead: number;
  date: string;
};
