export type TabKey = "home" | "practice" | "feedback" | "flashcards" | "history";

export interface ChatMessage {
  id: string;
  role: "coach" | "learner";
  text: string;
  createdAt?: string;
}

export interface FeedbackReport {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  focusAreas?: string[];
  naturalRewrite: string;
  sentenceToRemember: string;
  fluencyNote?: string;
  grammarNote?: string;
  vocabularyNote?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  example: string;
  tip: string;
}

export interface SessionSummary {
  id: string;
  topic: string;
  createdAt: string;
  durationMinutes: number;
  confidenceScore: number;
  takeaway: string;
  inputMode?: "text" | "speech";
  status: "completed";
}

export interface SessionRecord extends SessionSummary {
  transcript: ChatMessage[];
  feedback: FeedbackReport;
  flashcards: Flashcard[];
}

export interface PracticeSession {
  sessionId: string;
  topic: string;
  inputMode: "text" | "speech";
  transcript: ChatMessage[];
}

export interface DashboardSnapshot {
  streakDays: number;
  totalSessions: number;
  totalMinutes: number;
  recentTopic: string;
  recommendedFocus: string;
  weeklyMinutes: number;
  averageConfidence: number;
}

export interface DashboardStat {
  label: string;
  value: string;
}
