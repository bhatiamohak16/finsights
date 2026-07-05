"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { apiClient } from "@/lib/api";

interface ParsedResponse {
  parsed: { amount: number | null; category: string; merchant: string | null; date: string | null; note: string | null; confidence: number };
  source: string;
  rawMessage: string;
}

export const VoiceEntry = ({ onSaved, categories }: { onSaved: () => void; categories: Array<{ id: string; name: string }> }) => {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState<ParsedResponse | null>(null);
  const recognitionRef = useRef<any>(null);
  const silenceTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      if (!SpeechRecognition) {
        setSupported(false);
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join(" ");
        setTranscript(text);
        if (silenceTimer.current) {
          window.clearTimeout(silenceTimer.current);
        }
        silenceTimer.current = window.setTimeout(() => {
          recognition.stop();
        }, 2000);
      };
      recognition.onend = () => {
        setListening(false);
        if (silenceTimer.current) {
          window.clearTimeout(silenceTimer.current);
        }
      };
      recognitionRef.current = recognition;
    } catch (error) {
      setSupported(false);
    }
  }, []);

  const start = () => {
    try {
      setTranscript("");
      setParsed(null);
      setListening(true);
      recognitionRef.current?.start();
    } catch (error) {
      setListening(false);
    }
  };

  const stop = () => {
    try {
      recognitionRef.current?.stop();
      setListening(false);
    } catch (error) {
      setListening(false);
    }
  };

  const parse = async () => {
    try {
      const response = await apiClient.post<ParsedResponse>("/ai/parse-expense", { message: transcript });
      if (response.success) {
        setParsed(response.data);
      }
    } catch (error) {
      // ignore
    }
  };

  const save = async () => {
    if (!parsed?.parsed.amount) return;
    try {
      const categoryId = categories.find((category) => category.name === parsed.parsed.category)?.id ?? categories[0]?.id ?? "";
      await apiClient.post("/expenses", {
        amount: parsed.parsed.amount,
        categoryId,
        merchant: parsed.parsed.merchant,
        date: parsed.parsed.date ?? new Date().toISOString().split("T")[0],
        note: parsed.parsed.note,
        source: "VOICE"
      });
      onSaved();
      setParsed(null);
    } catch (error) {
      // ignore
    }
  };

  if (!supported) {
    return <p className="text-sm text-slate-500">Speech recognition not supported. Use manual entry.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button onClick={listening ? stop : start}>{listening ? "Stop" : "Start"}</Button>
        <Button variant="secondary" onClick={parse} disabled={!transcript}>Parse</Button>
      </div>
      <p className="text-sm text-slate-500">{transcript || "Say your expense…"}</p>
      {parsed && (
        <div className="rounded-lg border border-slate-200 p-3 text-sm">
          <p>Amount: {parsed.parsed.amount ?? "-"}</p>
          <p>Category: {parsed.parsed.category}</p>
          <p>Merchant: {parsed.parsed.merchant ?? "-"}</p>
          <Button className="mt-2" onClick={save}>Save</Button>
        </div>
      )}
    </div>
  );
};
