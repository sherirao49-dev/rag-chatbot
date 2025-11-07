import { NextResponse } from "next/server";
import { pipeline } from "@xenova/transformers";
import { addDoc } from "@/lib/vectorStore";
import { v4 as uuidv4 } from "uuid";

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
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // ✅ Dynamic ESM import for pdf-parse
    const pdfParse = (await import("pdf-parse")).default || (await import("pdf-parse"));
    const data = await pdfParse(buffer);

    const text = data.text?.replace(/\s+/g, " ").trim();

    if (!text || text.length < 10) {
      return NextResponse.json({ error: "PDF has no readable text" }, { status: 400 });
    }

    const embedding = await (await getEmbedder())(text, {
      pooling: "mean",
      normalize: true,
    });

    await addDoc({
      id: uuidv4(),
      text,
      embedding: embedding.data,
    });

    return NextResponse.json({ success: true, message: "PDF processed" });
  } catch (err) {
    console.error("PDF Upload Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
