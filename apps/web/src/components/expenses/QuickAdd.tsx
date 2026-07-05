"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { VoiceEntry } from "@/components/ai/VoiceEntry";
import { ChatEntry } from "@/components/ai/ChatEntry";

export const QuickAdd = ({ categories, onSaved }: { categories: Array<{ id: string; name: string; color: string }>; onSaved: () => void }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"manual" | "voice" | "chat">("manual");

  return (
    <>
      <Button
        className="fixed bottom-20 right-6 h-12 w-12 rounded-full p-0 shadow-lg md:bottom-6"
        onClick={() => setOpen(true)}
      >
        +
      </Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Quick add">
        <div className="mb-4 flex gap-2">
          <Button variant={tab === "manual" ? "primary" : "ghost"} onClick={() => setTab("manual")}>Manual</Button>
          <Button variant={tab === "voice" ? "primary" : "ghost"} onClick={() => setTab("voice")}>Voice</Button>
          <Button variant={tab === "chat" ? "primary" : "ghost"} onClick={() => setTab("chat")}>Chat</Button>
        </div>
        {tab === "manual" && <ExpenseForm categories={categories} onSaved={onSaved} />}
        {tab === "voice" && <VoiceEntry onSaved={onSaved} categories={categories} />}
        {tab === "chat" && <ChatEntry onSaved={onSaved} categories={categories} />}
      </Modal>
    </>
  );
};
