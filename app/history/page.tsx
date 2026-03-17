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
      eyebrow="History"
      title="Keep your progress visible."
      description="A simple session log is enough for this MVP: topic, confidence, duration, and one takeaway worth repeating."
    >
      <main className="page-grid">
        <SectionCard
          title="Learning trend"
          subtitle="Recent speaking activity, average confidence, common focus areas, and reusable phrases."
        >
          <LearningTrendPanel trend={trend} />
        </SectionCard>

        <SectionCard title="Recent sessions" subtitle="Newest first, with links back into the review flow.">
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
                  <span>confidence</span>
                </div>
                <div className="button-row">
                  <Link className="button secondary" href={`/feedback?sessionId=${session.id}`}>
                    Feedback
                  </Link>
                  <Link className="button secondary" href={`/flashcards?sessionId=${session.id}`}>
                    Flashcards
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
