import type { ChatMessage, FeedbackReport, Flashcard } from "@/lib/types";
import {
  createOpeningMessage,
  generateFeedbackReport as generateMockFeedbackReport,
  generateFlashcards as generateMockFlashcards,
  generateCoachReply as generateMockCoachReply,
  inferTopicLabel,
} from "@/lib/mock-ai-service";

interface OpenAIResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

const DEFAULT_BASE_URL =
  process.env.DASHSCOPE_BASE_URL ||
  process.env.OPENAI_BASE_URL ||
  "https://dashscope.aliyuncs.com/compatible-mode/v1";
const DEFAULT_MODEL = process.env.OPENAI_MODEL || process.env.DASHSCOPE_MODEL || "qwen-plus";

function transcriptToText(transcript: ChatMessage[]): string {
  return transcript
    .map((message) => `${message.role === "coach" ? "Coach" : "Learner"}: ${message.text}`)
    .join("\n");
}

function extractJsonBlock<T>(value: string): T {
  const fencedMatch = value.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const source = fencedMatch?.[1] ?? value;

  return JSON.parse(source) as T;
}

function countWords(value: string): number {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function isUsableFlashcardFront(value: string): boolean {
  const trimmed = value.trim();

  if (!trimmed) {
    return false;
  }

  if (/[.?!]/.test(trimmed)) {
    return false;
  }

  return countWords(trimmed) <= 4;
}

function normalizeFlashcards(cards: Array<Omit<Flashcard, "id">>): Flashcard[] {
  return cards
    .filter((card) => isUsableFlashcardFront(card.front || ""))
    .slice(0, 3)
    .map((card, index) => ({
      id: `openai-card-${index + 1}`,
      front: (card.front || `phrase-${index + 1}`).trim().toLowerCase(),
      back: (card.back || "").trim(),
      example: (card.example || "").trim(),
      tip: (card.tip || "").trim(),
    }));
}

async function createOpenAIResponse(instructions: string, input: string): Promise<string> {
  const apiKey = process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("No compatible API key is configured.");
  }

  const response = await fetch(`${DEFAULT_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: "system",
          content: instructions,
        },
        {
          role: "user",
          content: input,
        },
      ],
      temperature: 0.7,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Compatible chat request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as OpenAIResponse;
  const output = payload.choices?.[0]?.message?.content?.trim();

  if (!output) {
    throw new Error("Compatible chat provider returned an empty response.");
  }

  return output;
}

async function withFallback<T>(primary: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await primary();
  } catch {
    return fallback();
  }
}

async function generateCoachReply(transcript: ChatMessage[]): Promise<string> {
  return withFallback(
    async () => {
      const topic = inferTopicLabel(transcript);
      const input = [
        `Topic: ${topic}`,
        "Conversation transcript:",
        transcriptToText(transcript),
        "",
        "Write only the coach's next reply in natural English.",
      ].join("\n");

      return createOpenAIResponse(
        [
          "You are a supportive private English speaking coach.",
          "Reply in English only.",
          "Acknowledge the learner briefly, then ask one natural follow-up question.",
          "Do not sound mechanical or exam-like.",
          "Keep the reply under 70 words.",
        ].join(" "),
        input,
      );
    },
    () => generateMockCoachReply(transcript),
  );
}

async function generateFeedbackReport(transcript: ChatMessage[]): Promise<FeedbackReport> {
  return withFallback(
    async () => {
      const input = [
        "Analyze this English speaking practice transcript.",
        transcriptToText(transcript),
        "",
        "Return JSON only with keys:",
        "overallScore, strengths, improvements, focusAreas, naturalRewrite, sentenceToRemember, fluencyNote, grammarNote, vocabularyNote",
      ].join("\n");

      const output = await createOpenAIResponse(
        [
          "You are an encouraging English speaking coach.",
          "Return valid JSON only.",
          "overallScore must be an integer from 0 to 100.",
          "strengths, improvements, and focusAreas must be arrays of short strings.",
          "The feedback order should reflect: what went well, what to improve, a more natural way to say it, and one sentence worth remembering.",
        ].join(" "),
        input,
      );

      const parsed = extractJsonBlock<FeedbackReport>(output);

      return {
        overallScore: Number(parsed.overallScore) || 0,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        focusAreas: Array.isArray(parsed.focusAreas) ? parsed.focusAreas : [],
        naturalRewrite: parsed.naturalRewrite || "",
        sentenceToRemember: parsed.sentenceToRemember || "",
        fluencyNote: parsed.fluencyNote || "",
        grammarNote: parsed.grammarNote || "",
        vocabularyNote: parsed.vocabularyNote || "",
      };
    },
    () => generateMockFeedbackReport(transcript),
  );
}

async function generateFlashcards(transcript: ChatMessage[]): Promise<Flashcard[]> {
  return withFallback(
    async () => {
      const input = [
        "Create three English study flashcards from this transcript.",
        transcriptToText(transcript),
        "",
        "Return JSON only as an array of objects with keys: front, back, example, tip.",
        "front must be a reusable English phrase of 1 to 4 words, not a full sentence.",
        "Choose vocabulary or collocations worth repeating in future speaking practice.",
      ].join("\n");

      const output = await createOpenAIResponse(
        [
          "You create concise, useful English flashcards for speaking practice.",
          "Return valid JSON only.",
          "Choose short phrases worth reusing in future speaking sessions.",
          "Do not use full sentences for front.",
          "Prefer collocations, verbs, phrasal verbs, and short technical phrases.",
          "Each example should be natural English.",
        ].join(" "),
        input,
      );

      const parsed = extractJsonBlock<Array<Omit<Flashcard, "id">>>(output);
      const normalized = normalizeFlashcards(Array.isArray(parsed) ? parsed : []);

      if (normalized.length > 0) {
        return normalized;
      }

      throw new Error("Compatible provider returned unusable flashcards.");
    },
    () => generateMockFlashcards(transcript),
  );
}

export const openAICoachProvider = {
  createOpeningMessage,
  generateCoachReply,
  generateFeedbackReport,
  generateFlashcards,
  inferTopicLabel,
};
