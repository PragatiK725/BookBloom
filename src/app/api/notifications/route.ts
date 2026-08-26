import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

const WELCOME_NOTIFICATIONS = [
  {
    id: "welcome-1",
    type: "recommendation",
    title: "Welcome to BookBloom 🌸",
    body: "Start your reading journey by discovering your next favorite story in Discover.",
    read: false,
    createdAt: new Date().toISOString(),
    link: "/discover",
  },
];

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ notifications: WELCOME_NOTIFICATIONS });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ notifications: WELCOME_NOTIFICATIONS });
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (data && data.length > 0) {
      const formatted = data.map((n: any) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        read: Boolean(n.read),
        link: n.link,
        createdAt: n.created_at,
      }));
      return NextResponse.json({ notifications: formatted });
    }

    return NextResponse.json({ notifications: WELCOME_NOTIFICATIONS });
  } catch (err) {
    return NextResponse.json({ notifications: WELCOME_NOTIFICATIONS });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, readAll } = body;

    if (isServerSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (readAll) {
          await supabase.from("notifications").update({ read: true }).eq("user_id", user.id);
        } else if (id) {
          await supabase.from("notifications").update({ read: true }).eq("id", id).eq("user_id", user.id);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
