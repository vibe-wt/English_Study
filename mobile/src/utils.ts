import type { DashboardSnapshot, DashboardStat, SessionSummary } from "./types";

const topicLabels: Record<string, string> = {
  "daily life": "日常表达",
  "learning and goals": "学习目标",
  "work and career": "工作表达",
  travel: "旅行表达",
  "food and routines": "饮食与习惯",
};

export function translateTopicLabel(value: string): string {
  return topicLabels[value] ?? value;
}

export function formatSessionDate(value: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDuration(minutes: number): string {
  return `${minutes} 分钟`;
}

export function buildDashboardStats(snapshot: DashboardSnapshot): DashboardStat[] {
  return [
    { label: "连续练习", value: `${snapshot.streakDays} 天` },
    { label: "本周时长", value: `${snapshot.weeklyMinutes} 分钟` },
    { label: "平均自信度", value: `${snapshot.averageConfidence || "--"}` },
    { label: "累计练习", value: `${snapshot.totalSessions} 次` },
  ];
}

export function mapSummaryForDisplay(summary: SessionSummary): SessionSummary & {
  dateLabel: string;
  durationLabel: string;
  topicLabel: string;
} {
  return {
    ...summary,
    topicLabel: translateTopicLabel(summary.topic),
    dateLabel: formatSessionDate(summary.createdAt),
    durationLabel: formatDuration(summary.durationMinutes),
  };
}
