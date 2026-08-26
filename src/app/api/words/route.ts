import { NextRequest, NextResponse } from "next/server";
import { createClient, isServerSupabaseConfigured } from "@/lib/supabase/server";

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ words: [] });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ words: [] });
    }

    const { data, error } = await supabase
      .from("learned_words")
      .select("*, books(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const words = (data || []).map((w: any) => ({
      id: w.id,
      word: w.word,
      simpleMeaning: w.simple_meaning,
      contextualMeaning: w.contextual_meaning,
      example: w.example,
      synonyms: w.synonyms || [],
      antonyms: w.antonyms || [],
      partOfSpeech: w.part_of_speech,
      tone: w.tone,
      bookId: w.book_id,
      createdAt: w.created_at,
      book: w.books,
    }));

    return NextResponse.json({ words });
  } catch (err: any) {
    return NextResponse.json({ words: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { word, simpleMeaning, contextualMeaning, example, exampleSentence, synonyms, antonyms, partOfSpeech, tone, bookId } = body;

    if (!word || typeof word !== "string" || !word.trim()) {
      return NextResponse.json({ error: "Word is required" }, { status: 400 });
    }

    const cleanWord = word.trim();
    const cleanExample = example || exampleSentence || `The author used "${cleanWord}" to craft an evocative phrase.`;

    if (!isServerSupabaseConfigured()) {
      const newWord = {
        id: `w-${Date.now()}`,
        word: cleanWord,
        simpleMeaning: simpleMeaning || "",
        contextualMeaning: contextualMeaning || "",
        example: cleanExample,
        synonyms: synonyms || [],
        antonyms: antonyms || [],
        partOfSpeech: partOfSpeech || "word",
        tone: tone || "Literary",
        bookId: bookId || null,
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json({ word: newWord, success: true });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if word is already saved by this user
    const { data: existing } = await supabase
      .from("learned_words")
      .select("id")
      .eq("user_id", user.id)
      .ilike("word", cleanWord)
      .maybeSingle();

    if (existing) {
      // Update existing record
      const { data: updated, error: updateErr } = await supabase
        .from("learned_words")
        .update({
          simple_meaning: simpleMeaning,
          contextual_meaning: contextualMeaning,
          example: cleanExample,
          synonyms: synonyms || [],
          antonyms: antonyms || [],
          part_of_speech: partOfSpeech,
          book_id: bookId || null,
        })
        .eq("id", existing.id)
        .select("*, books(*)")
        .single();

      if (updateErr) throw updateErr;

      return NextResponse.json({
        word: {
          id: updated.id,
          word: updated.word,
          simpleMeaning: updated.simple_meaning,
          contextualMeaning: updated.contextual_meaning,
          example: updated.example,
          synonyms: updated.synonyms,
          antonyms: updated.antonyms,
          partOfSpeech: updated.part_of_speech,
          bookId: updated.book_id,
          createdAt: updated.created_at,
          book: updated.books,
        },
        success: true,
      });
    }

    const { data, error } = await supabase
      .from("learned_words")
      .insert({
        user_id: user.id,
        word: cleanWord,
        simple_meaning: simpleMeaning,
        contextual_meaning: contextualMeaning,
        example: cleanExample,
        synonyms: synonyms || [],
        antonyms: antonyms || [],
        part_of_speech: partOfSpeech,
        book_id: bookId || null,
      })
      .select("*, books(*)")
      .single();

    if (error) throw error;

    return NextResponse.json({
      word: {
        id: data.id,
        word: data.word,
        simpleMeaning: data.simple_meaning,
        contextualMeaning: data.contextual_meaning,
        example: data.example,
        synonyms: data.synonyms,
        antonyms: data.antonyms,
        partOfSpeech: data.part_of_speech,
        bookId: data.book_id,
        createdAt: data.created_at,
        book: data.books,
      },
      success: true,
    });
  } catch (err: any) {
    console.error("Save word API error:", err);
    return NextResponse.json({ error: err.message || "Failed to save word" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    if (isServerSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("learned_words").delete().eq("id", id).eq("user_id", user.id);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete word" }, { status: 500 });
  }
}
