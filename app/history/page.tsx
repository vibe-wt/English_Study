import Link from "next/link";

import { LearningTrendPanel } from "@/components/learning-trend";
import { PageShell } from "@/components/page-shell";
import { SectionCard } from "@/components/section-card";
import { formatDuration, formatSessionDate } from "@/lib/format";
import { getHistory, getLearningTrend } from "@/lib/session-store";

export const dynamic = "force-dynamic";

export default function HistoryPage() {
  const history = getHistory();
  const trend = getLearningTrend();

  return (
    <PageShell
      eyebrow="历史"
      title="把你的进步看得见。"
      description="这个 MVP 不做复杂数据面板，只保留最关键的练习记录、反馈分数和一句值得重复的话。"
    >
      <main className="page-grid">
        <SectionCard
          title="学习趋势"
          subtitle="最近的练习频率、自信度、常见改进点和值得反复说的短语。"
        >
          <LearningTrendPanel trend={trend} />
        </SectionCard>

        <SectionCard title="最近的练习记录" subtitle="按时间倒序，并且可以直接回到反馈和卡片。">
          <div className="history-list">
            {history.map((session) => (
              <article key={session.id} className="history-item">
                <div>
                  <p className="pill">{session.topic}</p>
                  <h3>{session.takeaway}</h3>
                  <p className="muted">
                    {formatSessionDate(session.createdAt)} · {formatDuration(session.durationMinutes)}
                  </p>
                </div>
                <div className="history-meta">
                  <strong>{session.confidenceScore}</strong>
                  <span>自信度</span>
                </div>
                <div className="button-row">
                  <Link className="button secondary" href={`/feedback?sessionId=${session.id}`}>
                    反馈
                  </Link>
                  <Link className="button secondary" href={`/flashcards?sessionId=${session.id}`}>
                    卡片
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </SectionCard>
      </main>
    </PageShell>
  );
}
