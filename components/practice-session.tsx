"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import type { ChatMessage } from "@/lib/types";

const TOPIC_HINTS = [
  "日常安排",
  "工作表达",
  "学习目标",
  "周末计划",
];

type SessionStatus = "booting" | "ready" | "sending" | "finishing";

export function PracticeSession() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [topicHint, setTopicHint] = useState("日常安排");
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<SessionStatus>("booting");
  const [error, setError] = useState("");

  useEffect(() => {
    void createSession("日常安排");
  }, []);

  async function createSession(nextTopic: string) {
    setStatus("booting");
    setError("");
    setInput("");

    const response = await fetch("/api/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ topic: nextTopic, inputMode: "text" }),
    });

    const payload = (await response.json()) as {
      sessionId: string;
      transcript: ChatMessage[];
    };

    setSessionId(payload.sessionId);
    setMessages(payload.transcript);
    setTopicHint(nextTopic);
    setStatus("ready");
  }

  async function sendMessage() {
    if (!sessionId || !input.trim() || status !== "ready") {
      return;
    }

    setStatus("sending");
    setError("");

    const response = await fetch(`/api/sessions/${sessionId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: input, inputMode: "text" }),
    });

    const payload = (await response.json()) as
      | { transcript: ChatMessage[] }
      | { error: string };

    if (!response.ok || "error" in payload) {
      setError("error" in payload ? payload.error : "发送失败，请稍后再试。");
      setStatus("ready");
      return;
    }

    setMessages(payload.transcript);
    setInput("");
    setStatus("ready");
  }

  async function finishSession() {
    if (!sessionId || status === "finishing" || status === "booting") {
      return;
    }

    setStatus("finishing");
    setError("");

    const response = await fetch(`/api/sessions/${sessionId}/complete`, {
      method: "POST",
    });

    const payload = (await response.json()) as { id?: string; error?: string };

    if (!response.ok || !payload.id) {
      setError(payload.error ?? "结束练习失败，请稍后再试。");
      setStatus("ready");
      return;
    }

    startTransition(() => {
      router.push(`/feedback?sessionId=${payload.id}`);
    });
  }

  return (
    <div className="practice-layout">
      <div className="topic-strip">
        {TOPIC_HINTS.map((hint) => {
          const active = hint === topicHint;

          return (
            <button
              key={hint}
              className={`topic-chip${active ? " active" : ""}`}
              disabled={status === "sending" || status === "finishing"}
              onClick={() => void createSession(hint)}
              type="button"
            >
              {hint}
            </button>
          );
        })}
      </div>

      <section className="section-card chat-panel">
        <div className="section-heading">
          <h2>10 分钟口语练习</h2>
          <p>
            当前先用文字练习。先把主流程跑顺，后面再接语音输入。
          </p>
        </div>

        <div className="chat-list" role="log" aria-live="polite">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`chat-bubble ${message.role === "coach" ? "coach" : "learner"}`}
            >
              <p className="chat-role">{message.role === "coach" ? "教练" : "你"}</p>
              <p>{message.text}</p>
            </article>
          ))}
        </div>

        <div className="chat-actions">
          <textarea
            className="textarea"
            disabled={status !== "ready"}
            onChange={(event) => setInput(event.target.value)}
            placeholder="试着直接用英文输入，例如：Today I practiced English for 15 minutes because I want to speak more confidently."
            rows={4}
            value={input}
          />

          {error ? <p className="error-text">{error}</p> : null}

          <div className="button-row">
            <button
              className="button"
              disabled={status !== "ready" || !input.trim()}
              onClick={() => void sendMessage()}
              type="button"
            >
              {status === "sending" ? "发送中..." : "发送回答"}
            </button>
            <button
              className="button secondary"
              disabled={messages.length < 3 || status === "finishing" || status === "booting"}
              onClick={() => void finishSession()}
              type="button"
            >
              {status === "finishing" ? "生成反馈中..." : "结束练习"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
