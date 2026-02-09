import { openai } from "@/src/lib/openai";
import { supabase } from "@/src/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { message } = await req.json();
  console.log("MESSAGE",message)

  // 1️⃣ Embed user query
  const embedding = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: message,
  });

  console.log(embedding.data[0].embedding)

  // 2️⃣ Vector search in Supabase
  const { data: docs } = await supabase.rpc(
    "match_support_docs",
    {
      query_embedding: embedding.data[0].embedding,
      match_threshold: 0.35,
      match_count: 5,
    }
  );
  console.log(docs)

  if (!docs || docs.length === 0) {
    return NextResponse.json({
      answer: "Sorry, I don't have information on that.",
    });
  }
  debugger

  const context = docs
  .map(d => `• ${d.title}\n${d.content}`)
  .join("\n\n");



  // 3️⃣ Ask OpenAI using ONLY retrieved context
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          `You are a customer support agent. Answer only using the provided context. If the answer is not available in the context, respond with “I don’t have that information.” For greetings or casual messages, respond politely instead of saying you don’t have information.
          Context:\n${context}`,
      },
      {
        role: "user",
        content: `Question:\n${message}`,
      },
    ],
  });


  return NextResponse.json({
    answer: completion.choices[0].message.content,
  });
}
