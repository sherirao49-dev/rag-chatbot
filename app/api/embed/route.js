import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { pipeline } from "@xenova/transformers";
import { addDoc } from "@/lib/vectorStore";

export const runtime = "nodejs";

let embedder;

async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  return embedder;
}

export async function POST(req) {
  try {
    const { text } = await req.json();
    if (!text?.trim()) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const emb = await (await getEmbedder())(text, { pooling: "mean", normalize: true });

    await addDoc({
      id: uuidv4(),
      text,
      embedding: emb.data,
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
