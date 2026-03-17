import Link from "next/link";

import { LearningTrendPanel } from "@/components/learning-trend";
import { PageShell } from "@/components/page-shell";
import { SectionCard } from "@/components/section-card";
import { formatDuration, formatSessionDate } from "@/lib/format";
import {
  getDashboardSnapshot,
  getLatestSessionRecord,
  getLearningTrend,
} from "@/lib/session-store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const snapshot = getDashboardSnapshot();
  const latestSession = getLatestSessionRecord();
  const trend = getLearningTrend();

  return (
    <PageShell
      eyebrow="English Coach"
      title="Practice English in one calm daily loop."
      description="Open fast, speak for a few minutes, get useful feedback, and review what matters tomorrow."
    >
      <main className="page-grid">
        <section className="hero-panel">
          <div>
            <p className="eyebrow">Today&apos;s focus</p>
            <h2>Keep it short, natural, and consistent.</h2>
            <p className="hero-copy">
              This MVP is built around a 10-minute speaking habit: answer, follow up, review,
              remember.
            </p>
          </div>
          <div className="button-row">
            <Link className="button" href="/practice">
              Start practice
            </Link>
            <Link className="button secondary" href="/history">
              Review history
            </Link>
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <p className="stat-label">Streak</p>
            <strong>{snapshot.streakDays} days</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">Sessions</p>
            <strong>{snapshot.totalSessions}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">Minutes practiced</p>
            <strong>{snapshot.totalMinutes}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">This week</p>
            <strong>{snapshot.weeklyMinutes} min</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">Avg confidence</p>
            <strong>{snapshot.averageConfidence || "--"}</strong>
          </article>
        </section>

        <SectionCard
          title="Recommended next step"
          subtitle="Pulled from the most recent completed practice session."
        >
          <p className="callout-text">{snapshot.recommendedFocus}</p>
        </SectionCard>

        <SectionCard
          title="Learning trend"
          subtitle="A lightweight trend view for daily use, not a heavy analytics dashboard."
        >
          <LearningTrendPanel trend={trend} />
        </SectionCard>

        <SectionCard title="Main flow" subtitle="The app stays focused on one end-to-end speaking habit.">
          <div className="flow-list">
            <p>1. Start a short practice session.</p>
            <p>2. Answer naturally in English.</p>
            <p>3. Let the coach ask follow-up questions.</p>
            <p>4. End the session and review feedback.</p>
            <p>5. Save vocabulary as flashcards for tomorrow.</p>
          </div>
        </SectionCard>

        <SectionCard title="Latest session" subtitle="Quick review without opening a heavy dashboard.">
          {latestSession ? (
            <div className="history-item latest-session">
              <div>
                <p className="pill">{latestSession.topic}</p>
                <h3>{latestSession.takeaway}</h3>
                <p className="muted">
                  {formatSessionDate(latestSession.createdAt)} ·{" "}
                  {formatDuration(latestSession.durationMinutes)}
                </p>
              </div>
              <div className="button-row">
                <Link className="button secondary" href={`/feedback?sessionId=${latestSession.id}`}>
                  Open feedback
                </Link>
                <Link className="button secondary" href={`/flashcards?sessionId=${latestSession.id}`}>
                  Open flashcards
                </Link>
              </div>
            </div>
          ) : (
            <p className="muted">No sessions yet. Start with a short speaking prompt.</p>
          )}
        </SectionCard>
      </main>
    </PageShell>
  );
}
