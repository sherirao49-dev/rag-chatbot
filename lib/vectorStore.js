import fs from "fs/promises";
import path from "path";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
}

export async function loadStore() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const data = await fs.readFile(STORE_PATH, "utf8");
    return JSON.parse(data);
  } catch {
    return { docs: [] };
  }
}

export async function saveStore(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2));
}

export async function addDoc({ id, text, embedding }) {
  const store = await loadStore();
  store.docs.push({ id, text, embedding: Array.from(embedding) });
  await saveStore(store);
}

export async function searchTopK(queryEmb, k = 4) {
  const store = await loadStore();
  const scored = store.docs.map((doc) => ({
    ...doc,
    score: cosine(queryEmb, doc.embedding),
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, k);
}
