import { NextResponse } from "next/server";
import { CLOUD_DEPLOYMENT } from "@/config";
import { pipeline } from "@xenova/transformers";
import { addDoc } from "@/lib/vectorStore";
import { v4 as uuidv4 } from "uuid";

export const runtime = "nodejs";

let embedder;
async function getEmbedder() {
  if (!embedder) embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  return embedder;
}

export async function POST(req) {
  if (CLOUD_DEPLOYMENT) {
    return NextResponse.json({
      success: false,
      message: "RAG memory disabled in cloud mode",
    });
  }

  try {
    const { text } = await req.json();
    const emb = await (await getEmbedder())(text, { pooling: "mean", normalize: true });

    await addDoc({
      id: uuidv4(),
      text,
      embedding: emb.data,
    });

    return NextResponse.json({ success: true, stored: text.slice(0,100)+"..." });
  } catch (err) {
    console.error("Embed error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
