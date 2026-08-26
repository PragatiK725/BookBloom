import { NextRequest, NextResponse } from "next/server";
import { searchRealBooks } from "@/lib/books-service";
import { BOOKS } from "@/lib/data";

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query required" }, { status: 400 });
    }

    const q = query.toLowerCase().trim();
    let searchKeyword = q;
    let detectedGenre: string | undefined = undefined;
    let detectedMood: string | undefined = undefined;
    let reason = "Picked based on your prompt and reading preferences";

    // 1. If OpenAI API key is set, extract search intent
    if (process.env.OPENAI_API_KEY) {
      try {
        const completion = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are a reading recommendation assistant. Analyze the user prompt and extract search parameters. Return ONLY JSON with: searchKeywords (string for Google Books search, e.g. 'emotional hope literary fiction'), genre (one of Fiction, Fantasy, Romance, Mystery, Sci-Fi, Historical Fiction, Self-help, Memoir), mood (one of Cozy, Emotional, Adventurous, Thought-provoking, Romantic, Dark, Funny, Inspirational), reason (1 short sentence explaining why these match, e.g. 'Matches your request for uplifting, character-driven fiction').",
              },
              {
                role: "user",
                content: query,
              },
            ],
          }),
        });

        if (completion.ok) {
          const data = await completion.json();
          const parsed = JSON.parse(data.choices[0].message.content);
          if (parsed.searchKeywords) searchKeyword = parsed.searchKeywords;
          if (parsed.genre) detectedGenre = parsed.genre;
          if (parsed.mood) detectedMood = parsed.mood;
          if (parsed.reason) reason = parsed.reason;
        }
      } catch (err) {
        console.warn("OpenAI prompt extraction fallback:", err);
      }
    } else {
      // Rule-based fallback
      const moodMap: Record<string, { genre: string; mood: string; reason: string }> = {
        cozy: { genre: "Romance", mood: "Cozy", reason: "Matching your cozy, heartwarming mood" },
        emotional: { genre: "Fiction", mood: "Emotional", reason: "Books with deep emotional resonance and hopeful arcs" },
        adventurous: { genre: "Fantasy", mood: "Adventurous", reason: "Exciting adventures with vivid worldbuilding" },
        "thought-provoking": { genre: "Fiction", mood: "Thought-provoking", reason: "Deep, reflective stories that linger" },
        romantic: { genre: "Romance", mood: "Romantic", reason: "Engaging romance stories with great chemistry" },
        dark: { genre: "Mystery", mood: "Dark", reason: "Atmospheric, mysterious, and captivating" },
        funny: { genre: "Fiction", mood: "Funny", reason: "Lighthearted reads full of wit and charm" },
        inspirational: { genre: "Self-help", mood: "Inspirational", reason: "Inspiring books that motivate and uplift" },
      };

      for (const [key, val] of Object.entries(moodMap)) {
        if (q.includes(key)) {
          detectedGenre = val.genre;
          detectedMood = val.mood;
          reason = val.reason;
          break;
        }
      }
    }

    // 2. Fetch real books from Google Books / Open Library
    const realBooks = await searchRealBooks(searchKeyword, {
      genre: detectedGenre,
      mood: detectedMood,
      limit: 4,
    });

    return NextResponse.json({
      books: realBooks.length > 0 ? realBooks : BOOKS.slice(0, 4),
      reason,
    });
  } catch (err) {
    console.error("AI book recommendation error:", err);
    return NextResponse.json({ books: BOOKS.slice(0, 4), reason: "Popular recommendations" });
  }
}
