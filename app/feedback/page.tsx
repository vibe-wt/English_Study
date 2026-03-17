import Link from "next/link";

import { PageShell } from "@/components/page-shell";
import { SectionCard } from "@/components/section-card";
import { getLatestSessionRecord, getSessionRecord } from "@/lib/session-store";

export const dynamic = "force-dynamic";

interface FeedbackPageProps {
  searchParams: Promise<{
    sessionId?: string;
  }>;
}

export default async function FeedbackPage({ searchParams }: FeedbackPageProps) {
  const { sessionId } = await searchParams;
  const record = (sessionId ? getSessionRecord(sessionId) : undefined) ?? getLatestSessionRecord();

  return (
    <PageShell
      eyebrow="反馈"
      title="每次练完，马上看到清晰又不打击人的反馈。"
      description="这份复盘只保留最有用的四件事：哪里做得好、哪里可优化、更自然的表达、以及值得记住的一句话。"
    >
      <main className="page-grid">
        {record ? (
          <>
            <section className="score-panel">
              <p className="eyebrow">整体自信度</p>
              <div className="score-badge">{record.feedback.overallScore}</div>
              <p className="muted">{record.topic}</p>
            </section>

            <SectionCard title="你说得好的地方">
              <div className="insight-list">
                {record.feedback.strengths.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="可以继续优化的地方">
              <div className="insight-list">
                {record.feedback.improvements.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
              <div className="tag-list feedback-tags">
                {record.feedback.focusAreas.map((area) => (
                  <span key={area} className="tag">
                    {area}
                  </span>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="更自然的表达方式">
              <p className="callout-text">{record.feedback.naturalRewrite}</p>
            </SectionCard>

            <SectionCard title="建议记住的一句话">
              <p className="callout-text">{record.feedback.sentenceToRemember}</p>
              <div className="feedback-notes">
                <p>{record.feedback.fluencyNote}</p>
                <p>{record.feedback.grammarNote}</p>
                <p>{record.feedback.vocabularyNote}</p>
              </div>
            </SectionCard>

            <div className="button-row">
              <Link className="button" href={`/flashcards?sessionId=${record.id}`}>
                复习卡片
              </Link>
              <Link className="button secondary" href="/practice">
                再练一轮
              </Link>
            </div>
          </>
        ) : (
          <SectionCard title="还没有反馈">
            <p className="muted">先完成一轮练习，这里就会出现你的复盘结果。</p>
          </SectionCard>
        )}
      </main>
    </PageShell>
  );
}
