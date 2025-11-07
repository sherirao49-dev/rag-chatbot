"use client";

import { useState, Fragment } from "react";
import { Send, Plus } from "lucide-react";
import { Transition, Dialog } from "@headlessui/react";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [loading, setLoading] = useState(false);

  // Drawer state
  const [isOpen, setIsOpen] = useState(false);
  const [knowledge, setKnowledge] = useState("");

  // Send message to RAG chat
  async function sendMessage(e: any) {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: userMessage.content }),
    });

    const data = await res.json();
    const botMessage = { role: "assistant", content: data.answer || "Error" };
    setMessages((prev) => [...prev, botMessage]);
    setLoading(false);
  }

  // Save text knowledge
  async function saveKnowledge() {
    await fetch("/api/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: knowledge }),
    });

    setKnowledge("");
    setIsOpen(false);
    alert("✅ Knowledge saved!");
  }

  // Upload PDF file
  async function uploadFile(file: File) {
    const form = new FormData();
    form.append("file", file);

    await fetch("/api/upload", {
      method: "POST",
      body: form,
    });

    alert("✅ File uploaded & processed!");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white flex flex-col items-center p-6">
      
      <h1 className="text-3xl font-bold mt-6 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-300">
        🤖 Modern AI RAG Assistant
      </h1>

      {/* Chat Window */}
      <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl p-6 h-[70vh] flex flex-col border border-white/20">
        
        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[75%] p-3 rounded-xl text-sm ${
                msg.role === "user"
                  ? "ml-auto bg-purple-600"
                  : "mr-auto bg-white/20 backdrop-blur text-white"
              }`}
            >
              {msg.content}
            </div>
          ))}
          {loading && (
            <div className="mr-auto bg-white/30 backdrop-blur text-white p-3 rounded-xl text-sm">
              thinking...
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Ask anything..."
            className="flex-1 p-3 rounded-xl bg-white/20 border border-white/30 placeholder-gray-300 text-white focus:outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 p-3 rounded-xl flex items-center justify-center"
          >
            <Send size={20} />
          </button>
        </form>
      </div>

      {/* Floating Add Knowledge Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 bg-cyan-500 hover:bg-cyan-600 p-4 rounded-full shadow-lg"
      >
        <Plus size={26} />
      </button>

      {/* Drawer Panel */}
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsOpen(false)}>
          <div className="fixed inset-0 bg-black/50" />

          <div className="fixed bottom-0 left-0 right-0 p-6 bg-[#1E293B] border-t border-white/20 rounded-t-xl">
            
            <Dialog.Title className="text-lg font-bold mb-3">
              📥 Add Knowledge
            </Dialog.Title>

            {/* Drag & Drop PDF */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file) uploadFile(file);
              }}
              className="w-full border border-white/30 rounded-lg p-4 text-center bg-white/10 cursor-pointer mb-3 hover:bg-white/20"
            >
              📂 Drag & Drop PDF here
            </div>

            {/* File Input */}
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadFile(file);
              }}
              className="w-full mb-3 text-white"
            />

            {/* Manual Text Entry */}
            <textarea
              className="w-full h-32 p-3 rounded-lg bg-white/20 border border-white/30 text-white mb-2"
              placeholder="Paste text or notes here..."
              value={knowledge}
              onChange={(e) => setKnowledge(e.target.value)}
            />

            <button
              onClick={saveKnowledge}
              className="bg-cyan-500 hover:bg-cyan-600 w-full p-3 rounded-lg font-semibold"
            >
              💾 Save Text
            </button>
          </div>
        </Dialog>
      </Transition>
    </main>
  );
}
