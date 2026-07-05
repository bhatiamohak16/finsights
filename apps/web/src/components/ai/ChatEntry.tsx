"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiClient } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const ChatEntry = ({ onSaved, categories }: { onSaved: () => void; categories: Array<{ id: string; name: string }> }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any>(null);

  const send = async () => {
    if (!input.trim()) return;
    const newMessages: ChatMessage[] = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await apiClient.post<any>("/ai/parse-expense", { message: input, history: newMessages });
      if (response.success) {
        const parsed = response.data.parsed;
        if (parsed?.amount) {
          setMessages((prev: ChatMessage[]) => [...prev, { role: "assistant", content: `Detected ₹${parsed.amount} for ${parsed.category}.` }]);
          setPreview(parsed);
        } else {
          setMessages((prev: ChatMessage[]) => [...prev, { role: "assistant", content: "Not an expense." }]);
          setPreview(null);
        }
      }
    } catch (error) {
      setMessages((prev: ChatMessage[]) => [...prev, { role: "assistant", content: "Unable to parse right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    if (!preview?.amount) return;
    try {
      const categoryId = categories.find((category) => category.name === preview.category)?.id ?? categories[0]?.id ?? "";
      await apiClient.post("/expenses", {
        amount: preview.amount,
        categoryId,
        merchant: preview.merchant,
        date: preview.date ?? new Date().toISOString().split("T")[0],
        note: preview.note,
        source: "CHAT"
      });
      onSaved();
      setPreview(null);
    } catch (error) {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-lg border border-slate-200 p-3">
        {messages.map((message: ChatMessage, index: number) => (
          <div key={index} className={`rounded-lg px-3 py-2 text-sm ${message.role === "user" ? "bg-indigo-50 text-right" : "bg-slate-100"}`}>
            {message.content}
          </div>
        ))}
        {loading && <div className="text-xs text-slate-500">Thinking...</div>}
      </div>
      {preview && (
        <div className="rounded-lg border border-slate-200 p-3 text-sm">
          <p>Amount: {preview.amount}</p>
          <p>Category: {preview.category}</p>
          <p>Merchant: {preview.merchant ?? "-"}</p>
          <Button className="mt-2" onClick={save}>Save</Button>
        </div>
      )}
      <div className="flex gap-2">
        <Input value={input} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setInput(event.target.value)} placeholder="Type an expense..." />
        <Button onClick={send}>Send</Button>
      </div>
    </div>
  );
};
