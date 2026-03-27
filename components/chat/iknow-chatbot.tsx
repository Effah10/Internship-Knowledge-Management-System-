"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  IKnowReply,
  IKNOW_SUGGESTED_PROMPTS,
  generateIKnowReply,
} from "@/services/iknow-assistant";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: IKnowReply["links"];
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function IKnowChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: makeId(),
      role: "assistant",
      text: "Hello, I am I KNOW. I can guide you on reports, templates, company search, announcements, and how to share your experience.",
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;

    function handleOutsidePointerDown(event: MouseEvent | TouchEvent) {
      const root = rootRef.current;
      const target = event.target as Node | null;
      if (!root || !target) return;
      if (root.contains(target)) return;
      setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
    };
  }, [open]);

  const canSend = input.trim().length > 0;

  const promptButtons = useMemo(() => IKNOW_SUGGESTED_PROMPTS, []);

  function pushAssistantReply(question: string) {
    const reply = generateIKnowReply(question);
    setMessages((prev) => [
      ...prev,
      { id: makeId(), role: "assistant", text: reply.text, links: reply.links },
    ]);
  }

  function sendMessage(text: string) {
    const value = text.trim();
    if (!value) return;

    setMessages((prev) => [...prev, { id: makeId(), role: "user", text: value }]);
    pushAssistantReply(value);
    setInput("");
    setShowSuggestions(false);
  }

  function onDragStart(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, input, a, textarea, select")) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: position.x,
      baseY: position.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onDragMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const nextX = drag.baseX + (e.clientX - drag.startX);
    const nextY = drag.baseY + (e.clientY - drag.startY);
    setPosition({ x: nextX, y: nextY });
  }

  function onDragEnd(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // no-op
    }
  }

  return (
    <div
      ref={rootRef}
      className="fixed bottom-4 right-3 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      onPointerDown={onDragStart}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
    >
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`group relative inline-flex h-[4.2rem] w-[4.2rem] items-center justify-center rounded-full border-2 border-brand-gold/70 bg-gradient-to-br from-[#015d33] via-portal-green to-[#00a55b] text-white shadow-[0_22px_48px_rgba(0,77,38,0.38)] ring-4 ring-white/95 transition duration-200 hover:scale-[1.03] hover:ring-brand-gold/45 ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          aria-label="Open I KNOW assistant"
        >
          <span className="pointer-events-none absolute -left-[6.2rem] top-1/2 -translate-y-1/2 rounded-full border border-brand-gold/40 bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-portal-green shadow-[0_10px_22px_rgba(15,23,42,0.2)]">
            I-KNOW
          </span>
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.35),transparent_42%)]" />
          <span className="pointer-events-none absolute -inset-2 rounded-full border border-portal-green/25" />
          <span className="pointer-events-none absolute -inset-3 rounded-full border border-brand-gold/35 opacity-80" />
          <svg
            viewBox="0 0 24 24"
            className="relative h-7 w-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 11.5a7.5 7.5 0 0 1 7.5-7.5h1A7.5 7.5 0 0 1 20 11.5v.1a7.5 7.5 0 0 1-7.5 7.5h-1A7.5 7.5 0 0 1 4 11.6v-.1Z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 11.5h7M8.5 14.5h4.5M9.3 7.8l1.1 1.1M14.9 7.8l-1.1 1.1" />
          </svg>
          <span className="absolute -right-1 -top-1 rounded-full border border-white/60 bg-brand-gold px-1.5 py-0.5 text-[9px] font-black tracking-[0.16em] text-portal-green shadow-sm">
            AI
          </span>
        </button>
      )}

      {open ? (
        <section
          className="w-[min(92vw,350px)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_54px_rgba(15,23,42,0.24)] transition-all duration-200"
          aria-hidden={!open}
        >
            <header className="flex items-start justify-between gap-2 border-b border-slate-200 bg-gradient-to-r from-portal-green to-[#006736] px-3.5 py-2.5 text-white">
              <div>
                <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em]">I-KNOW</h2>
                <p className="text-[11px] text-white/85">Internship Knowledge Assistant</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-white/25 bg-white/10 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
              >
                Minimize
              </button>
            </header>

            <div ref={listRef} className="max-h-[285px] min-h-[200px] space-y-2.5 overflow-y-auto bg-[#f8fafc] px-3.5 py-3.5">
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className={`max-w-[90%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
                    msg.role === "assistant"
                      ? "border border-slate-200 bg-white text-slate-700"
                      : "ml-auto bg-portal-green text-white"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.links?.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.links.map((link) => (
                        <Link
                          key={`${msg.id}-${link.href}`}
                          href={link.href}
                          className="inline-flex rounded-full border border-portal-green/25 bg-portal-green/10 px-2.5 py-1 text-xs font-semibold text-portal-green hover:bg-portal-green/15"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
              {messages.length <= 1 ? (
                <p className="text-[11px] text-slate-500">
                  Ask a question or tap one of the quick prompts below.
                </p>
              ) : null}
            </div>

            <div className="border-t border-slate-200 bg-white px-3.5 py-3">
              {showSuggestions ? (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {promptButtons.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-slate-200 bg-[#f8fafc] px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-portal-green/30 hover:text-portal-green"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              ) : null}
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about reports, templates, companies..."
                  className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none ring-portal-green/20 focus:ring-2"
                />
                <button
                  type="submit"
                  disabled={!canSend}
                  className="h-9 rounded-xl bg-portal-green px-3.5 text-[13px] font-bold text-white transition hover:bg-portal-green-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
        </section>
      ) : null}
    </div>
  );
}
