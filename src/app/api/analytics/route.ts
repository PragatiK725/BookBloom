import { NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

// Pure calculation of consecutive-day reading streak from actual database activity dates
function calculateRealStreak(activityDates: string[]): number {
  if (!activityDates || activityDates.length === 0) return 0;

  const validDates = new Set(activityDates.map((d) => d.slice(0, 10)));
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let startDate: Date;
  if (validDates.has(todayStr)) {
    startDate = today;
  } else if (validDates.has(yesterdayStr)) {
    startDate = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  const current = new Date(startDate);
  while (true) {
    const dStr = current.toISOString().slice(0, 10);
    if (validDates.has(dStr)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      stats: {
        booksRead: 0,
        pagesRead: 0,
        averageRating: 0,
        streakDays: 0,
        goal: 24,
      },
      monthly: [],
      genres: [],
      authors: [],
      activities: [],
    });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        stats: {
          booksRead: 0,
          pagesRead: 0,
          averageRating: 0,
          streakDays: 0,
          goal: 24,
        },
        monthly: [],
        genres: [],
        authors: [],
        activities: [],
      });
    }

    // 1. Fetch user preferences for reading goal
    const { data: pref } = await supabase
      .from("user_preferences")
      .select("reading_goal")
      .eq("user_id", user.id)
      .maybeSingle();

    const goal = pref?.reading_goal || 24;

    // 2. Fetch user_books with books metadata strictly for this user
    const { data: ubData } = await supabase
      .from("user_books")
      .select("*, books(*)")
      .eq("user_id", user.id);

    const userBooks = ubData || [];

    // 3. Fetch reading activity for streak, pages, and heatmap strictly for this user
    const { data: actData } = await supabase
      .from("reading_activity")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    const activities = actData || [];

    // Compute real stats
    const finishedBooks = userBooks.filter((ub: any) => ub.status === "finished");
    const totalBooks = finishedBooks.length;

    const totalPages = userBooks.reduce((sum: number, ub: any) => {
      const p = ub.books?.page_count || 300;
      return sum + (ub.status === "finished" ? p : (ub.current_page || 0));
    }, 0);

    const ratedBooks = userBooks.filter((ub: any) => ub.rating);
    const avgRating = ratedBooks.length > 0
      ? Number((ratedBooks.reduce((s: number, ub: any) => s + Number(ub.rating), 0) / ratedBooks.length).toFixed(1))
      : 0;

    const activityDates = activities.map((a: any) => a.date);
    const streakDays = calculateRealStreak(activityDates);

    // Monthly aggregation for the current year
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap: Record<string, { month: string; books: number; pages: number }> = {};
    monthNames.forEach((m) => {
      monthlyMap[m] = { month: m, books: 0, pages: 0 };
    });

    userBooks.forEach((ub: any) => {
      const dateStr = ub.finished_at || ub.started_at || ub.created_at;
      if (dateStr) {
        const m = monthNames[new Date(dateStr).getMonth()];
        if (monthlyMap[m]) {
          if (ub.status === "finished") monthlyMap[m].books += 1;
          monthlyMap[m].pages += ub.status === "finished" ? (ub.books?.page_count || 300) : (ub.current_page || 0);
        }
      }
    });

    const monthly = Object.values(monthlyMap);

    // Genre distribution from actual user books
    const genreCount: Record<string, number> = {};
    userBooks.forEach((ub: any) => {
      const g = ub.books?.genre || ub.books?.genres?.[0] || "Fiction";
      genreCount[g] = (genreCount[g] || 0) + 1;
    });

    const genreColors = ["#f4a8b5", "#98b9a6", "#e8c582", "#d4a5a5", "#b4c5e7", "#c4b5fd"];
    const genres = Object.entries(genreCount).map(([name, value], idx) => ({
      name,
      value,
      color: genreColors[idx % genreColors.length],
    }));

    // Top authors from actual user books
    const authorCount: Record<string, number> = {};
    userBooks.forEach((ub: any) => {
      const a = ub.books?.author;
      if (a) {
        authorCount[a] = (authorCount[a] || 0) + 1;
      }
    });

    const authors = Object.entries(authorCount)
      .map(([name, books]) => ({ name, books }))
      .sort((a, b) => b.books - a.books)
      .slice(0, 5);

    return NextResponse.json({
      stats: {
        booksRead: totalBooks,
        pagesRead: totalPages,
        averageRating: avgRating,
        streakDays,
        goal,
      },
      monthly,
      genres,
      authors,
      activities: activities.map((a: any) => ({
        date: a.date,
        pagesRead: a.pages_read || 0,
      })),
    });
  } catch (err: any) {
    console.error("Analytics route error:", err);
    return NextResponse.json({
      stats: {
        booksRead: 0,
        pagesRead: 0,
        averageRating: 0,
        streakDays: 0,
        goal: 24,
      },
      monthly: [],
      genres: [],
      authors: [],
      activities: [],
    });
  }
}
