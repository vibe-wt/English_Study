import Link from "next/link";

import { PageShell } from "@/components/page-shell";
import { SectionCard } from "@/components/section-card";
import { getLatestSessionRecord, getSessionRecord } from "@/lib/session-store";

export const dynamic = "force-dynamic";

interface FlashcardsPageProps {
  searchParams: Promise<{
    sessionId?: string;
  }>;
}

export default async function FlashcardsPage({ searchParams }: FlashcardsPageProps) {
  const { sessionId } = await searchParams;
  const record = (sessionId ? getSessionRecord(sessionId) : undefined) ?? getLatestSessionRecord();

  return (
    <PageShell
      eyebrow="卡片"
      title="把值得复用的表达留下来。"
      description="这里不是背整本词典，而是把今天练习里真正有用、明天还能说出来的内容留下来。"
    >
      <main className="page-grid">
        {record ? (
          <>
            <SectionCard
              title="来自最近一次练习"
              subtitle="根据本次对话自动生成的小卡片。"
            >
              <div className="flashcard-grid">
                {record.flashcards.map((card) => (
                  <article key={card.id} className="flashcard">
                    <p className="flashcard-front">{card.front}</p>
                    <p className="flashcard-back">{card.back}</p>
                    <p className="muted">{card.example}</p>
                    <p className="flashcard-tip">{card.tip}</p>
                  </article>
                ))}
              </div>
            </SectionCard>
            <div className="button-row">
              <Link className="button secondary" href={`/feedback?sessionId=${record.id}`}>
                返回反馈
              </Link>
              <Link className="button" href="/practice">
                再练一次
              </Link>
            </div>
          </>
        ) : (
          <SectionCard title="还没有卡片">
            <p className="muted">先完成一轮练习，这里会出现自动生成的复习卡片。</p>
          </SectionCard>
        )}
      </main>
    </PageShell>
  );
}
