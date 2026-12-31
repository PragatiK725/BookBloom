"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, BookOpen, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./ui";
import type { Book, UserBook } from "@/lib/types";
import { getUserBookByBookId } from "@/lib/data";

export function BookCover({
  book,
  size = "md",
  className,
  showStatus = false,
  linkable = true,
  userStatus,
}: {
  book: Book;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showStatus?: boolean;
  linkable?: boolean;
  userStatus?: UserBook | null;
}) {
  const [imgError, setImgError] = useState(false);
  const dims = {
    sm: { w: 100, h: 150 },
    md: { w: 160, h: 240 },
    lg: { w: 220, h: 330 },
    xl: { w: 280, h: 420 },
  }[size];
  const userBook = userStatus !== undefined ? userStatus : (showStatus ? getUserBookByBookId(book.id) : null);
  const hasValidCover = Boolean(book.coverUrl) && !imgError;

  const contents = (
    <div className="relative h-full w-full">
      {hasValidCover ? (
        <Image
          src={book.coverUrl}
          alt={book.title}
          fill
          sizes={`${dims.w}px`}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-cream-200 via-rose-50/60 to-sage-50/60 select-none">
          <BookOpen className="h-6 w-6 text-rose-400 mb-2 opacity-80" />
          <p className="line-clamp-3 font-display text-xs font-semibold text-ink-900 leading-tight">
            {book.title}
          </p>
          <p className="line-clamp-1 mt-1 text-[10px] text-ink-500">
            {book.author}
          </p>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/80 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <p className="line-clamp-2 text-xs font-medium text-white">
          {book.title}
        </p>
      </div>
      {userBook?.isFavorite && (
        <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 shadow-sm">
          <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />
        </div>
      )}
      {showStatus && userBook?.status === "reading" && (
        <div className="absolute left-2 top-2">
          <Badge variant="rose" className="bg-white/90 text-rose-600">
            <BookOpen className="h-3 w-3" /> Reading
          </Badge>
        </div>
      )}
      {book.rating && size !== "sm" && (
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-ink-700">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {book.rating}
        </div>
      )}
    </div>
  );

  const baseClassName = cn(
    "group relative block overflow-hidden rounded-xl bg-cream-200 book-shadow transition-all duration-300 hover:-translate-y-1 hover:shadow-bloom",
    className
  );
  const style = { width: dims.w, height: dims.h } as const;

  if (!linkable) {
    return (
      <div className={baseClassName} style={style}>
        {contents}
      </div>
    );
  }

  return (
    <Link href={`/book/${book.id}`} className={baseClassName} style={style}>
      {contents}
    </Link>
  );
}

export function BookCard({
  book,
  showGenres = true,
  showProgress = false,
  progress = 0,
  reason,
  trendingBadge,
  className,
}: {
  book: Book;
  showGenres?: boolean;
  showProgress?: boolean;
  progress?: number;
  reason?: string;
  trendingBadge?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group flex flex-col gap-3 rounded-bloom border border-cream-200/60 bg-white/70 p-3 shadow-soft transition-all duration-300 hover:shadow-bloom",
        className
      )}
    >
      <div className="flex gap-3">
        <BookCover book={book} size="sm" showStatus />
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <Link
              href={`/book/${book.id}`}
              className="line-clamp-2 font-display text-base font-semibold text-ink-900 transition-colors group-hover:text-rose-500"
            >
              {book.title}
            </Link>
            <p className="mt-0.5 line-clamp-1 text-sm text-ink-500">
              {book.author}
            </p>
            {showGenres && (
              <div className="mt-2 flex flex-wrap gap-1">
                {book.genres.slice(0, 2).map((g) => (
                  <Badge key={g} variant="outline" className="text-[10px]">
                    {g}
                  </Badge>
                ))}
              </div>
            )}
            {reason && (
              <p className="mt-2 line-clamp-2 text-xs italic text-sage-500">
                ✨ {reason}
              </p>
            )}
            {trendingBadge && (
              <Badge variant="amber" className="mt-2 text-[10px]">
                {trendingBadge}
              </Badge>
            )}
          </div>
        </div>
      </div>
      {showProgress && (
        <div>
          <div className="mb-1 flex justify-between text-xs text-ink-500">
            <span>Progress</span>
            <span className="font-semibold text-ink-700">{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-cream-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
