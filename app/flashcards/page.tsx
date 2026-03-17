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
      eyebrow="Flashcards"
      title="Save a few phrases worth reusing."
      description="Keep the review light. The goal is not to memorize everything, only the useful phrases you can speak again tomorrow."
    >
      <main className="page-grid">
        {record ? (
          <>
            <SectionCard
              title="From your latest session"
              subtitle="Small review deck generated from the mock coach."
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
                Back to feedback
              </Link>
              <Link className="button" href="/practice">
                Practice again
              </Link>
            </div>
          </>
        ) : (
          <SectionCard title="No flashcards yet">
            <p className="muted">Finish a session first, then review the generated phrases here.</p>
          </SectionCard>
        )}
      </main>
    </PageShell>
  );
}
