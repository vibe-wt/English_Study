export type MessageRole = "coach" | "learner";
export type SessionInputMode = "text" | "speech";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  createdAt: string;
}

export interface FeedbackReport {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  focusAreas: string[];
  naturalRewrite: string;
  sentenceToRemember: string;
  fluencyNote: string;
  grammarNote: string;
  vocabularyNote: string;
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
  inputMode: SessionInputMode;
  status: "completed";
}

export interface SessionRecord extends SessionSummary {
  transcript: ChatMessage[];
  feedback: FeedbackReport;
  flashcards: Flashcard[];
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

export interface DailyTrendPoint {
  date: string;
  label: string;
  minutes: number;
  sessions: number;
  averageConfidence: number;
}

export interface FocusAreaStat {
  label: string;
  count: number;
}

export interface LearningTrend {
  dailyActivity: DailyTrendPoint[];
  weeklyMinutes: number;
  weeklySessions: number;
  averageConfidence: number;
  focusAreas: FocusAreaStat[];
  phraseHighlights: string[];
}
