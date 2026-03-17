import type { ChatMessage, FeedbackReport, Flashcard } from "@/lib/types";
import { mockCoachProvider } from "@/lib/mock-ai-service";
import { openAICoachProvider } from "@/lib/openai-provider";

export interface CoachProvider {
  createOpeningMessage(topicHint?: string): string;
  generateCoachReply(transcript: ChatMessage[]): Promise<string>;
  generateFeedbackReport(transcript: ChatMessage[]): Promise<FeedbackReport>;
  generateFlashcards(transcript: ChatMessage[]): Promise<Flashcard[]>;
  inferTopicLabel(transcript: ChatMessage[]): string;
}

export function getCoachProvider(): CoachProvider {
  const configuredProvider = process.env.AI_PROVIDER?.toLowerCase();
  const provider =
    configuredProvider ??
    (process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY ? "dashscope" : "mock");

  switch (provider) {
    case "dashscope":
    case "openai":
      return openAICoachProvider;
    case "mock":
    default:
      return mockCoachProvider;
  }
}
