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
          <p className="stat-label">最近 7 天</p>
          <strong>{trend.weeklySessions} 次</strong>
        </article>
        <article className="trend-summary-card">
          <p className="stat-label">练习时长</p>
          <strong>{trend.weeklyMinutes} 分钟</strong>
        </article>
        <article className="trend-summary-card">
          <p className="stat-label">平均自信度</p>
          <strong>{trend.averageConfidence || "--"}</strong>
        </article>
      </div>

      <div className="trend-bars" aria-label="最近 7 天口语练习情况">
        {trend.dailyActivity.map((day) => {
          const height = day.minutes > 0 ? Math.max((day.minutes / maxMinutes) * 100, 18) : 8;

          return (
            <article key={day.date} className="trend-day">
              <div className="trend-track">
                <div className="trend-fill" style={{ height: `${height}%` }} />
              </div>
              <p className="trend-value">{day.minutes}分</p>
              <p className="trend-label">{day.label}</p>
            </article>
          );
        })}
      </div>

      <div className="trend-meta-grid">
        <div className="tag-block">
          <p className="tag-block-title">高频改进点</p>
          <div className="tag-list">
            {trend.focusAreas.length > 0 ? (
              trend.focusAreas.map((item) => (
                <span key={item.label} className="tag">
                  {item.label} · {item.count}
                </span>
              ))
            ) : (
              <span className="tag">还没有数据</span>
            )}
          </div>
        </div>

        <div className="tag-block">
          <p className="tag-block-title">值得复用的短语</p>
          <div className="tag-list">
            {trend.phraseHighlights.length > 0 ? (
              trend.phraseHighlights.map((phrase) => (
                <span key={phrase} className="tag tag-accent">
                  {phrase}
                </span>
              ))
            ) : (
              <span className="tag tag-accent">还没有短语</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
