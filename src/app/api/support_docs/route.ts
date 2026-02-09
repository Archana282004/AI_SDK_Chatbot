import { openai } from "@/src/lib/openai";
import { supabase } from "@/src/lib/supabase";

export async function POST(req: Request) {
  const docs: { title: string; content: string }[] = await req.json();

  if (!Array.isArray(docs) || docs.length === 0) {
    return new Response("Invalid input", { status: 400 });
  }

  // 1️⃣ Generate embeddings in batch
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: docs.map(d => d.content),
  });

  // 2️⃣ Prepare rows
  const rows = docs.map((doc, index) => ({
    title: doc.title,
    content: doc.content,
    embedding: embeddingResponse.data[index].embedding,
  }));

  // 3️⃣ Insert all at once
  const { error } = await supabase
    .from("support_docs")
    .insert(rows);

  if (error) {
    return new Response(error.message, { status: 500 });
  }

  return Response.json({ inserted: rows.length });
  
}
