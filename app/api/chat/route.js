import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { pipeline } from "@xenova/transformers";
import { searchTopK } from "@/lib/vectorStore";
import { CLOUD_DEPLOYMENT } from "@/config";

export const runtime = "nodejs";

let embedder;

async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  return embedder;
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req) {
  try {
    const { question } = await req.json();
    if (!question?.trim()) {
      return NextResponse.json({ error: "No question" }, { status: 400 });
    }

    let context = "";

    // Local RAG only — Cloud mode = no memory lookup
    if (!CLOUD_DEPLOYMENT) {
      const qEmb = await (await getEmbedder())(question, { pooling: "mean", normalize: true });
      const hits = await searchTopK(Array.from(qEmb.data), 4);
      context = hits.map(h => h.text).join("\n\n");
    }

    const systemPrompt = `You are a helpful AI assistant. 
If context is empty say 'I do not have stored knowledge for this in cloud mode'.
Use only context if available.`;

    const userPrompt = `Context:\n${context}\n\nQuestion: ${question}`;

    const reply = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
    });

    return NextResponse.json({
      answer: reply.choices[0].message.content,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
