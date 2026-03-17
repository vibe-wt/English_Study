import { getCoachProvider } from "@/lib/ai-service";
import {
  createOpeningMessage as createMockOpeningMessage,
  generateCoachReply as generateMockCoachReply,
  generateFeedbackReport as generateMockFeedbackReport,
  generateFlashcards as generateMockFlashcards,
} from "@/lib/mock-ai-service";
import type {
  ChatMessage,
  DashboardSnapshot,
  DailyTrendPoint,
  FocusAreaStat,
  LearningTrend,
  SessionInputMode,
  SessionRecord,
  SessionSummary,
} from "@/lib/types";

interface ActiveSession {
  id: string;
  startedAt: string;
  inputMode: SessionInputMode;
  topicHint?: string;
  transcript: ChatMessage[];
}

interface StoreState {
  activeSessions: Map<string, ActiveSession>;
  completedSessions: SessionRecord[];
}

declare global {
  var __englishStudyStore: StoreState | undefined;
}

const coachProvider = getCoachProvider();

function createMessage(role: ChatMessage["role"], text: string, createdAt?: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    text,
    createdAt: createdAt ?? new Date().toISOString(),
  };
}

function buildSeedRecord(
  id: string,
  topic: string,
  createdAt: string,
  durationMinutes: number,
  learnerAnswers: string[],
): SessionRecord {
  const transcript: ChatMessage[] = [createMessage("coach", createMockOpeningMessage(topic), createdAt)];

  learnerAnswers.forEach((answer, index) => {
    transcript.push(createMessage("learner", answer, createdAt));

    if (index < learnerAnswers.length - 1) {
      transcript.push(createMessage("coach", generateMockCoachReply(transcript), createdAt));
    }
  });

  const feedback = generateMockFeedbackReport(transcript);
  const flashcards = generateMockFlashcards(transcript);

  return {
    id,
    topic,
    createdAt,
    durationMinutes,
    confidenceScore: feedback.overallScore,
    takeaway: feedback.sentenceToRemember,
    inputMode: "text",
    status: "completed",
    transcript,
    feedback,
    flashcards,
  };
}

function createInitialState(): StoreState {
  return {
    activeSessions: new Map(),
    completedSessions: [
      buildSeedRecord("seed-learning", "learning and goals", "2026-03-16T08:10:00.000Z", 9, [
        "I want to improve my English speaking because I use it in my work and also in daily life.",
        "Short practice feels realistic for me, so I can stay consistent even on busy days.",
        "I will know I am improving when I can answer questions faster and with less hesitation.",
      ]),
      buildSeedRecord("seed-routine", "daily life", "2026-03-15T11:30:00.000Z", 7, [
        "My day starts early, and I usually make coffee before I check my messages.",
        "A short walk after lunch gives me more energy in the afternoon.",
        "I relax at night by reading or listening to simple English podcasts.",
      ]),
    ],
  };
}

const store = globalThis.__englishStudyStore ?? createInitialState();
globalThis.__englishStudyStore = store;

function sortByRecent<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

export function createPracticeSession(topicHint?: string, inputMode: SessionInputMode = "text") {
  const id = crypto.randomUUID();
  const openingMessage = createMessage("coach", coachProvider.createOpeningMessage(topicHint));

  const session: ActiveSession = {
    id,
    startedAt: new Date().toISOString(),
    inputMode,
    topicHint: topicHint?.trim() || undefined,
    transcript: [openingMessage],
  };

  store.activeSessions.set(id, session);

  return {
    sessionId: id,
    transcript: session.transcript,
    inputMode,
    topic: topicHint?.trim() || "daily life",
  };
}

export async function addLearnerTurn(sessionId: string, text: string): Promise<ChatMessage[]> {
  const session = store.activeSessions.get(sessionId);

  if (!session) {
    throw new Error("Session not found.");
  }

  const trimmedText = text.trim();

  if (!trimmedText) {
    throw new Error("Message cannot be empty.");
  }

  session.transcript.push(createMessage("learner", trimmedText));
  session.transcript.push(
    createMessage("coach", await coachProvider.generateCoachReply(session.transcript)),
  );

  return [...session.transcript];
}

function buildSummary(record: SessionRecord): SessionSummary {
  return {
    id: record.id,
    topic: record.topic,
    createdAt: record.createdAt,
    durationMinutes: record.durationMinutes,
    confidenceScore: record.confidenceScore,
    takeaway: record.takeaway,
    inputMode: record.inputMode,
    status: record.status,
  };
}

export async function completePracticeSession(sessionId: string): Promise<SessionRecord> {
  const session = store.activeSessions.get(sessionId);

  if (!session) {
    const existingRecord = getSessionRecord(sessionId);

    if (!existingRecord) {
      throw new Error("Session not found.");
    }

    return existingRecord;
  }

  const topic = session.topicHint ?? coachProvider.inferTopicLabel(session.transcript);
  const feedback = await coachProvider.generateFeedbackReport(session.transcript);
  const flashcards = await coachProvider.generateFlashcards(session.transcript);
  const durationMinutes = Math.max(5, Math.round((session.transcript.length - 1) * 1.2));
  const record: SessionRecord = {
    id: session.id,
    topic,
    createdAt: session.startedAt,
    durationMinutes,
    confidenceScore: feedback.overallScore,
    takeaway: feedback.sentenceToRemember,
    inputMode: session.inputMode,
    status: "completed",
    transcript: [...session.transcript],
    feedback,
    flashcards,
  };

  store.completedSessions = sortByRecent([record, ...store.completedSessions]);
  store.activeSessions.delete(sessionId);

  return record;
}

export function getSessionRecord(sessionId: string): SessionRecord | undefined {
  return store.completedSessions.find((record) => record.id === sessionId);
}

export function getLatestSessionRecord(): SessionRecord | undefined {
  return sortByRecent(store.completedSessions)[0];
}

export function getHistory(): SessionSummary[] {
  return sortByRecent(store.completedSessions).map(buildSummary);
}

function getLocalDayKey(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getStreakDays(records: SessionRecord[]): number {
  const uniqueDays = new Set(sortByRecent(records).map((record) => getLocalDayKey(record.createdAt)));

  return uniqueDays.size;
}

function getFocusAreaStats(records: SessionRecord[]): FocusAreaStat[] {
  const counts = new Map<string, number>();

  records.forEach((record) => {
    record.feedback.focusAreas.forEach((area) => {
      counts.set(area, (counts.get(area) ?? 0) + 1);
    });
  });

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 4)
    .map(([label, count]) => ({ label, count }));
}

function getPhraseHighlights(records: SessionRecord[]): string[] {
  const phrases = records
    .flatMap((record) => record.flashcards.map((card) => card.front))
    .filter(Boolean);

  return [...new Set(phrases)].slice(0, 4);
}

function buildDailyActivity(records: SessionRecord[], days = 7): DailyTrendPoint[] {
  const now = new Date();
  const buckets = new Map<string, SessionRecord[]>();

  records.forEach((record) => {
    const key = getLocalDayKey(record.createdAt);
    const bucket = buckets.get(key) ?? [];
    bucket.push(record);
    buckets.set(key, bucket);
  });

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (days - index - 1));

    const key = getLocalDayKey(date);
    const bucket = buckets.get(key) ?? [];
    const minutes = bucket.reduce((sum, record) => sum + record.durationMinutes, 0);
    const sessions = bucket.length;
    const averageConfidence =
      sessions > 0
        ? Math.round(bucket.reduce((sum, record) => sum + record.confidenceScore, 0) / sessions)
        : 0;

    return {
      date: key,
      label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      minutes,
      sessions,
      averageConfidence,
    };
  });
}

export function getDashboardSnapshot(): DashboardSnapshot {
  const records = sortByRecent(store.completedSessions);
  const totalMinutes = records.reduce((sum, record) => sum + record.durationMinutes, 0);
  const latest = records[0];
  const recentRecords = records.slice(0, 7);
  const weeklyMinutes = recentRecords.reduce((sum, record) => sum + record.durationMinutes, 0);
  const averageConfidence =
    recentRecords.length > 0
      ? Math.round(
          recentRecords.reduce((sum, record) => sum + record.confidenceScore, 0) /
            recentRecords.length,
        )
      : 0;

  return {
    streakDays: getStreakDays(records),
    totalSessions: records.length,
    totalMinutes,
    recentTopic: latest?.topic ?? "daily life",
    recommendedFocus: latest?.feedback.improvements[0] ?? "Add one reason and one example.",
    weeklyMinutes,
    averageConfidence,
  };
}

export function getLearningTrend(): LearningTrend {
  const records = sortByRecent(store.completedSessions);
  const dailyActivity = buildDailyActivity(records);
  const weeklyMinutes = dailyActivity.reduce((sum, day) => sum + day.minutes, 0);
  const weeklySessions = dailyActivity.reduce((sum, day) => sum + day.sessions, 0);
  const averageConfidence =
    weeklySessions > 0
      ? Math.round(
          dailyActivity.reduce((sum, day) => sum + day.averageConfidence * day.sessions, 0) /
            weeklySessions,
        )
      : 0;

  return {
    dailyActivity,
    weeklyMinutes,
    weeklySessions,
    averageConfidence,
    focusAreas: getFocusAreaStats(records),
    phraseHighlights: getPhraseHighlights(records),
  };
}
