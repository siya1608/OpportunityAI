"use client";

import { useState, useRef, useEffect } from "react";
import {
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { ChatSession } from "@/types";

interface AssistantClientProps {
  initialSessions: ChatSession[];
  targetRole: string;
  hasResume: boolean;
  hasRoadmap: boolean;
}

const STARTER_PROMPTS = [
  "What 2 projects should I build to stand out for internships?",
  "How can I improve my resume score right now?",
  "How should I prepare for technical interviews over the next 3 weeks?",
  "Which career track fits my skills best right now?",
];

export function AssistantClient({
  initialSessions,
  targetRole,
  hasResume,
  hasRoadmap,
}: AssistantClientProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(initialSessions);
  const [activeId, setActiveId] = useState<string | null>(initialSessions[0]?.id || null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeSession = sessions.find((s) => s.id === activeId) || null;
  const messages = activeSession?.messages || [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  async function sendMessage(textOverride?: string) {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    setError(null);
    if (!textOverride) setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeId,
          message: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (!textOverride) setInput(content);
        setError(data.error || "Could not reach AI Career Mentor.");
        return;
      }

      const updated = data.session as ChatSession;
      setSessions((prev) => {
        const exists = prev.some((s) => s.id === updated.id);
        return exists
          ? [updated, ...prev.filter((s) => s.id !== updated.id)]
          : [updated, ...prev];
      });
      setActiveId(updated.id);
    } catch {
      if (!textOverride) setInput(content);
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteSession(id: string) {
    const previousSessions = sessions;
    const previousActiveId = activeId;
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
    try {
      const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setSessions(previousSessions);
        setActiveId(previousActiveId);
        setError("Could not delete conversation.");
      }
    } catch {
      setSessions(previousSessions);
      setActiveId(previousActiveId);
      setError("Network error while deleting conversation.");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar Conversation History */}
      <aside className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-5 lg:col-span-4">
        <button
          type="button"
          onClick={() => {
            setActiveId(null);
            setError(null);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF2E88] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF5CA8]"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New Mentoring Chat
        </button>

        {/* Loaded Context Pill */}
        <div className="mt-5 rounded-2xl border border-[#1E1E28] bg-[#060608] p-3.5 text-[11px] text-[#9898A6]">
          <div className="font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
            Active Mentor Context
          </div>
          <ul className="mt-2 space-y-1">
            <li>• Target Role: {targetRole}</li>
            <li>• Resume Insights: {hasResume ? "Loaded" : "Not uploaded yet"}</li>
            <li>• Roadmap Progress: {hasRoadmap ? "Loaded" : "Not generated yet"}</li>
          </ul>
        </div>

        <div className="mt-5">
          <div className="mb-2 text-[11px] font-mono-tech uppercase tracking-wider text-[#7D7D8C]">
            Conversation History ({sessions.length})
          </div>
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {sessions.length === 0 ? (
              <p className="text-xs text-[#6F6F7D]">No saved conversations yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                    activeId === s.id
                      ? "border-[#FF2E88] bg-[#160F15]"
                      : "border-[#1E1E28] bg-[#060608] hover:border-[#2F2F3E]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-medium text-white">{s.title}</div>
                    <div className="mt-0.5 text-[10px] text-[#7D7D8C]">
                      {s.messages.length} messages
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(s.id)}
                    className="text-[#6F6F7D] hover:text-red-400"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="flex h-[640px] flex-col rounded-3xl border border-[#22222C] bg-[#0B0B0F] lg:col-span-8">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2D2029] bg-[#150E14] text-[#FF2E88]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-white">
                Your Personal AI Career Mentor
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9898A6]">
                Ask anything about internships, project architecture, resume phrasing, or skill
                strategy. Every answer adapts to your profile.
              </p>

              <div className="mt-6 grid w-full max-w-xl gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-2xl border border-[#242430] bg-[#060608] p-3.5 text-left text-xs text-[#D2D2DC] transition-colors hover:border-[#FF2E88] hover:text-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#FF2E88] text-white"
                      : "border border-[#23232E] bg-[#060608] text-[#E6E6F0]"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#23232E] bg-[#060608] px-4 py-3 text-xs text-[#9898A6]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF2E88]" />
                Thinking with your career context…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 mb-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="border-t border-[#1D1D26] p-4"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${targetRole} interviews, resume edits, or project ideas...`}
              className="flex-1 rounded-full border border-[#262632] bg-[#060608] px-5 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF2E88] text-white transition-colors hover:bg-[#FF5CA8] disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

