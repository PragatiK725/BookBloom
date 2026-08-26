"use client";

import { useEffect, useState } from "react";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  Area,
  AreaChart,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { Container, SectionTitle, Card } from "@/components/ui";
import {
  BookOpen,
  Library,
  Target,
  Flame,
  Trophy,
  TrendingUp,
  Calendar,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const PIE_COLORS = ["#D85555", "#5F8350", "#E8C582", "#EC7676", "#9DBA8B", "#7A6F62", "#B83D3D"];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const res = await fetch("/api/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (e) {
        console.error("Analytics fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, [user]);

  const stats = data?.stats || {
    booksRead: 0,
    pagesRead: 0,
    averageRating: 0,
    streakDays: 0,
    goal: 24,
  };
  const monthly = data?.monthly || [];
  const genres = data?.genres || [];
  const topAuthors = data?.authors || [];
  const streak = stats.streakDays || 0;
  const progressPct = stats.goal > 0 ? Math.min(100, Math.round((stats.booksRead / stats.goal) * 100)) : 0;

  // Build heatmap data strictly from actual database activity
  const today = new Date();
  const activityMap = new Map<string, number>();
  (data?.activities || []).forEach((a: any) => {
    if (a.date) {
      const dKey = a.date.slice(0, 10);
      activityMap.set(dKey, (activityMap.get(dKey) || 0) + (a.pagesRead || 0));
    }
  });

  const heatmap: { date: string; pages: number; week: number; dow: number }[] = [];
  for (let i = 16 * 7 - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    const week = Math.floor(i / 7);
    heatmap.push({
      date: iso,
      pages: activityMap.get(iso) || 0,
      week,
      dow,
    });
  }

  if (loading && !data) {
    return (
      <Container className="py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500" />
      </Container>
    );
  }

  return (
    <Container className="py-6 lg:py-10">
      <header className="mb-6">
        <p className="text-sm text-ink-500">Your reading story so far</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          Analytics
        </h1>
      </header>

      {/* Top stat cards — strictly real calculated values */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Books read"
          value={stats.booksRead.toString()}
          color="rose"
        />
        <StatCard
          icon={<Library className="h-4 w-4" />}
          label="Pages read"
          value={stats.pagesRead.toLocaleString()}
          color="sage"
        />
        <StatCard
          icon={<Flame className="h-4 w-4" />}
          label="Reading streak"
          value={`${streak} days`}
          color="amber"
        />
        <StatCard
          icon={<Trophy className="h-4 w-4" />}
          label="Year goal"
          value={`${progressPct}%`}
          color="cream"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly reading */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<TrendingUp className="h-5 w-5 text-rose-500" />}
            title="Monthly Reading"
            subtitle="Pages and books by month"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="pagesG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EC7676" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#EC7676" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="booksG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5F8350" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#5F8350" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBD9B8" opacity={0.4} />
                <XAxis
                  dataKey="month"
                  stroke="#9C9185"
                  style={{ fontSize: 12 }}
                />
                <YAxis stroke="#9C9185" style={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255,255,255,0.95)",
                    border: "1px solid #EBD9B8",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pages"
                  stroke="#D85555"
                  strokeWidth={2}
                  fill="url(#pagesG)"
                />
                <Area
                  type="monotone"
                  dataKey="books"
                  stroke="#5F8350"
                  strokeWidth={2}
                  fill="url(#booksG)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Pages
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sage-500" /> Books
            </span>
          </div>
        </Card>

        {/* Goal radial */}
        <Card>
          <SectionTitle
            icon={<Target className="h-5 w-5 text-sage-500" />}
            title="Reading Goal"
          />
          <div className="flex flex-col items-center justify-center">
            <div className="h-56 w-56">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="80%"
                  outerRadius="100%"
                  data={[
                    {
                      name: "Goal",
                      value: progressPct,
                      fill: "#D85555",
                    },
                  ]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar
                    dataKey="value"
                    cornerRadius={10}
                    background={{ fill: "#F4E9D6" }}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="-mt-36 text-center">
              <p className="font-display text-4xl font-bold text-ink-900">
                {stats.booksRead} / {stats.goal || 24}
              </p>
              <p className="text-sm text-ink-500">books this year</p>
              <p className="mt-2 text-xs font-semibold text-rose-500">
                {progressPct}% complete
              </p>
            </div>
            <div className="mt-32 text-center">
              <p className="text-sm text-ink-700">
                {stats.booksRead === 0
                  ? "Start a book to begin working toward your goal!"
                  : (stats.goal || 24) - stats.booksRead > 0
                    ? `Just ${(stats.goal || 24) - stats.booksRead} more to reach your goal!`
                    : "You did it! Time to set a new goal."}
              </p>
            </div>
          </div>
        </Card>

        {/* Genre pie */}
        <Card>
          <SectionTitle
            icon={<Library className="h-5 w-5 text-rose-500" />}
            title="Favorite Genres"
          />
          <div className="h-56">
            {genres.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center">
                <p className="text-xs text-ink-400">Read books to see your genre breakdown.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genres}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {genres.map((_g: any, i: number) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255,255,255,0.95)",
                      border: "1px solid #EBD9B8",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {genres.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
              {genres.slice(0, 6).map((g: any, i: number) => (
                <span key={g.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <span className="text-ink-700">
                    {g.name} ({g.value})
                  </span>
                </span>
              ))}
            </div>
          )}
        </Card>

        {/* Top authors */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<Trophy className="h-5 w-5 text-amber-500" />}
            title="Favorite Authors"
            subtitle="By books finished"
          />
          <div className="h-56">
            {topAuthors.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center">
                <p className="text-xs text-ink-400">Finish books to rank your favorite authors.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topAuthors.map((a: any) => ({ name: a.name, value: a.books || a.value || 1 }))} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBD9B8" opacity={0.4} />
                  <XAxis type="number" stroke="#9C9185" style={{ fontSize: 12 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={140}
                    stroke="#9C9185"
                    style={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255,255,255,0.95)",
                      border: "1px solid #EBD9B8",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" fill="#D85555" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Reading activity heatmap — strictly real database dates */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<Calendar className="h-5 w-5 text-sage-500" />}
            title="Reading Activity"
            subtitle="Last 16 weeks"
          />
          <div className="overflow-x-auto">
            <div className="inline-flex flex-col gap-1.5">
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <div
                    key={d}
                    className="h-3 w-3 text-[8px] text-ink-400"
                    style={{ visibility: d % 2 === 1 ? "visible" : "hidden" }}
                  >
                    {["", "Mon", "", "Wed", "", "Fri", ""][d]}
                  </div>
                ))}
              </div>
              <div className="flex gap-1">
                {Array.from({ length: 16 }).map((_, week) => (
                  <div key={week} className="flex flex-col gap-1">
                    {Array.from({ length: 7 }).map((_, dow) => {
                      const cell = heatmap.find(
                        (c) => c.week === 15 - week && c.dow === dow
                      );
                      const pages = cell?.pages || 0;
                      const intensity = Math.min(pages / 60, 1);
                      return (
                        <div
                          key={dow}
                          title={cell ? `${cell.date} · ${pages} pages` : ""}
                          className="h-3 w-3 rounded-sm transition hover:scale-125"
                          style={{
                            background:
                              pages === 0
                                ? "#F4E9D6"
                                : `rgba(216, 85, 85, ${0.2 + intensity * 0.8})`,
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-end gap-2 text-[10px] text-ink-500">
                <span>Less</span>
                {[0.2, 0.4, 0.6, 0.8, 1].map((v) => (
                  <div
                    key={v}
                    className="h-3 w-3 rounded-sm"
                    style={{ background: `rgba(216, 85, 85, ${v})` }}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Container>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "rose" | "sage" | "amber" | "cream";
}) {
  const c = {
    rose: "bg-rose-100 text-rose-500",
    sage: "bg-sage-100 text-sage-500",
    amber: "bg-amber-100 text-amber-600",
    cream: "bg-cream-200 text-ink-700",
  }[color];
  return (
    <Card className="p-4">
      <div className={`mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg ${c}`}>
        {icon}
      </div>
      <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </Card>
  );
}
