"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

interface UserAvatarProps {
  name?: string | null;
  avatarUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  ring?: boolean;
}

const SIZE_CLASSES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-xl font-bold",
  xl: "h-24 w-24 sm:h-28 sm:w-28 text-3xl sm:text-4xl font-bold",
};

// Generates consistent soft gradient based on name
function getGradient(name?: string | null) {
  if (!name) return "from-rose-300 via-rose-400 to-rose-500";
  const charCode = name.charCodeAt(0) || 0;
  const palettes = [
    "from-rose-300 via-rose-400 to-rose-500",
    "from-rose-400 via-rose-300 to-sage-300",
    "from-sage-300 via-sage-400 to-sage-500",
    "from-amber-300 via-rose-300 to-rose-400",
  ];
  return palettes[charCode % palettes.length];
}

export function UserAvatar({
  name,
  avatarUrl,
  size = "md",
  className,
  ring = true,
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  const initial = (name || "Reader")
    .trim()
    .charAt(0)
    .toUpperCase();

  const isCustomUploaded = Boolean(avatarUrl && !imageError && !avatarUrl.includes("images.unsplash.com/photo-1494790108377-be9c29b29330"));

  if (isCustomUploaded && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || "User avatar"}
        onError={() => setImageError(true)}
        className={cn(
          "rounded-2xl object-cover shadow-soft transition-all",
          ring && "ring-2 ring-rose-200",
          SIZE_CLASSES[size],
          className
        )}
      />
    );
  }

  const gradient = getGradient(name);

  return (
    <div
      aria-label={name || "User avatar"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white font-display shadow-soft select-none",
        gradient,
        ring && "ring-2 ring-rose-200/80",
        SIZE_CLASSES[size],
        className
      )}
    >
      {initial ? <span>{initial}</span> : <User className="h-1/2 w-1/2" />}
    </div>
  );
}
