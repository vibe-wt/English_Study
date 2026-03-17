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
      eyebrow="英语口语教练"
      title="把每天开口说英语，变成一个轻松可持续的习惯。"
      description="快速打开，练几分钟，马上看到反馈，再把值得记住的内容留给明天复习。"
    >
      <main className="page-grid">
        <section className="hero-panel">
          <div>
            <p className="eyebrow">今日重点</p>
            <h2>别追求复杂，先把开口这件事坚持下来。</h2>
            <p className="hero-copy">
              这个 MVP 围绕一个 10 分钟口语闭环设计：开口、追问、反馈、复习。
            </p>
          </div>
          <div className="button-row">
            <Link className="button" href="/practice">
              开始练习
            </Link>
            <Link className="button secondary" href="/history">
              查看历史
            </Link>
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <p className="stat-label">连续练习</p>
            <strong>{snapshot.streakDays} 天</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">总练习次数</p>
            <strong>{snapshot.totalSessions}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">累计时长</p>
            <strong>{snapshot.totalMinutes} 分钟</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">本周时长</p>
            <strong>{snapshot.weeklyMinutes} 分钟</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">平均自信度</p>
            <strong>{snapshot.averageConfidence || "--"}</strong>
          </article>
        </section>

        <SectionCard
          title="接下来建议你重点练什么"
          subtitle="基于最近一次练习自动提取。"
        >
          <p className="callout-text">{snapshot.recommendedFocus}</p>
        </SectionCard>

        <SectionCard
          title="学习趋势"
          subtitle="给你看清最近的练习状态，不做复杂仪表盘。"
        >
          <LearningTrendPanel trend={trend} />
        </SectionCard>

        <SectionCard title="核心流程" subtitle="整个产品只服务一个完整主链路。">
          <div className="flow-list">
            <p>1. 开始一轮简短口语练习。</p>
            <p>2. 用英文自然回答。</p>
            <p>3. 让 AI 继续追问你。</p>
            <p>4. 结束后查看反馈。</p>
            <p>5. 把值得记住的词组存成卡片。</p>
          </div>
        </SectionCard>

        <SectionCard title="最近一次练习" subtitle="不需要复杂后台，也能快速回看。">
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
                  查看反馈
                </Link>
                <Link className="button secondary" href={`/flashcards?sessionId=${latestSession.id}`}>
                  查看卡片
                </Link>
              </div>
            </div>
          ) : (
            <p className="muted">还没有练习记录。先开始一轮简短口语练习。</p>
          )}
        </SectionCard>
      </main>
    </PageShell>
  );
}
