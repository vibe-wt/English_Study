import type { ChatMessage, FeedbackReport, Flashcard } from "@/lib/types";
import { mockCoachProvider } from "@/lib/mock-ai-service";

export interface CoachProvider {
  createOpeningMessage(topicHint?: string): string;
  generateCoachReply(transcript: ChatMessage[]): string;
  generateFeedbackReport(transcript: ChatMessage[]): FeedbackReport;
  generateFlashcards(transcript: ChatMessage[]): Flashcard[];
  inferTopicLabel(transcript: ChatMessage[]): string;
}

export function getCoachProvider(): CoachProvider {
  const provider = process.env.AI_PROVIDER?.toLowerCase() ?? "mock";

  switch (provider) {
    case "mock":
    default:
      return mockCoachProvider;
  }
}
