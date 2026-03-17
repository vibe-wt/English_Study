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
      eyebrow="Feedback"
      title="Supportive feedback after each session."
      description="The report stays simple: what went well, what to improve, a more natural version, and one sentence worth remembering."
    >
      <main className="page-grid">
        {record ? (
          <>
            <section className="score-panel">
              <p className="eyebrow">Overall confidence</p>
              <div className="score-badge">{record.feedback.overallScore}</div>
              <p className="muted">{record.topic}</p>
            </section>

            <SectionCard title="What you did well">
              <div className="insight-list">
                {record.feedback.strengths.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="What can be improved">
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

            <SectionCard title="A more natural way to say it">
              <p className="callout-text">{record.feedback.naturalRewrite}</p>
            </SectionCard>

            <SectionCard title="A sentence worth remembering">
              <p className="callout-text">{record.feedback.sentenceToRemember}</p>
              <div className="feedback-notes">
                <p>{record.feedback.fluencyNote}</p>
                <p>{record.feedback.grammarNote}</p>
                <p>{record.feedback.vocabularyNote}</p>
              </div>
            </SectionCard>

            <div className="button-row">
              <Link className="button" href={`/flashcards?sessionId=${record.id}`}>
                Review flashcards
              </Link>
              <Link className="button secondary" href="/practice">
                Start another session
              </Link>
            </div>
          </>
        ) : (
          <SectionCard title="No feedback yet">
            <p className="muted">Finish one practice session and your report will appear here.</p>
          </SectionCard>
        )}
      </main>
    </PageShell>
  );
}
