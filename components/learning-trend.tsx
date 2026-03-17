import type { LearningTrend } from "@/lib/types";

interface LearningTrendProps {
  trend: LearningTrend;
}

export function LearningTrendPanel({ trend }: LearningTrendProps) {
  const maxMinutes = Math.max(...trend.dailyActivity.map((day) => day.minutes), 10);

  return (
    <div className="trend-panel">
      <div className="trend-summary-grid">
        <article className="trend-summary-card">
          <p className="stat-label">Last 7 days</p>
          <strong>{trend.weeklySessions} sessions</strong>
        </article>
        <article className="trend-summary-card">
          <p className="stat-label">Practice time</p>
          <strong>{trend.weeklyMinutes} min</strong>
        </article>
        <article className="trend-summary-card">
          <p className="stat-label">Average confidence</p>
          <strong>{trend.averageConfidence || "--"}</strong>
        </article>
      </div>

      <div className="trend-bars" aria-label="Last 7 days speaking activity">
        {trend.dailyActivity.map((day) => {
          const height = day.minutes > 0 ? Math.max((day.minutes / maxMinutes) * 100, 18) : 8;

          return (
            <article key={day.date} className="trend-day">
              <div className="trend-track">
                <div className="trend-fill" style={{ height: `${height}%` }} />
              </div>
              <p className="trend-value">{day.minutes}m</p>
              <p className="trend-label">{day.label}</p>
            </article>
          );
        })}
      </div>

      <div className="trend-meta-grid">
        <div className="tag-block">
          <p className="tag-block-title">Recurring focus</p>
          <div className="tag-list">
            {trend.focusAreas.length > 0 ? (
              trend.focusAreas.map((item) => (
                <span key={item.label} className="tag">
                  {item.label} · {item.count}
                </span>
              ))
            ) : (
              <span className="tag">No focus area yet</span>
            )}
          </div>
        </div>

        <div className="tag-block">
          <p className="tag-block-title">Useful phrases</p>
          <div className="tag-list">
            {trend.phraseHighlights.length > 0 ? (
              trend.phraseHighlights.map((phrase) => (
                <span key={phrase} className="tag tag-accent">
                  {phrase}
                </span>
              ))
            ) : (
              <span className="tag tag-accent">No phrases yet</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
