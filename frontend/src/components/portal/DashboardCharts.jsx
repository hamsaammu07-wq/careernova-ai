const DEFAULT_COLORS = [
  '#2563eb',
  '#0f766e',
  '#d97706',
  '#7c3aed',
  '#dc2626',
  '#475569',
];

export function HorizontalBarChart({ items = [], emptyMessage = 'No data available yet.' }) {
  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const maxVal = safeItems.reduce((max, item) => Math.max(max, Number(item.value) || 0), 0);

  if (safeItems.length === 0 || total === 0) {
    return (
      <p style={{ color: 'var(--cn-slate-500)', fontSize: '0.9rem', margin: '8px 0' }}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="chart-bar-list" role="list">
      {safeItems.map((item, idx) => {
        const value = Number(item.value) || 0;
        const widthPct = maxVal > 0 ? Math.max(value > 0 ? 6 : 0, Math.round((value / maxVal) * 100)) : 0;
        const sharePct = total > 0 ? Math.round((value / total) * 100) : 0;
        const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];

        return (
          <div key={item.label} className="chart-bar-item" role="listitem">
            <div className="chart-bar-item__header">
              <span className="chart-bar-item__label">
                <span className="chart-bar-item__dot" style={{ backgroundColor: color }} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span className="chart-bar-item__value">
                {value.toLocaleString()} ({sharePct}%)
              </span>
            </div>
            <div className="chart-bar-track" aria-hidden="true">
              <div
                className="chart-bar-fill"
                style={{ width: `${widthPct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DonutBreakdownChart({
  items = [],
  centerLabel = 'Total',
  emptyMessage = 'No breakdown data available yet.',
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  if (safeItems.length === 0 || total === 0) {
    return (
      <p style={{ color: 'var(--cn-slate-500)', fontSize: '0.9rem', margin: '8px 0' }}>
        {emptyMessage}
      </p>
    );
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const segments = safeItems
    .map((item, idx) => {
      const value = Number(item.value) || 0;
      const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
      const fraction = total > 0 ? value / total : 0;
      const strokeLength = fraction * circumference;
      const dashOffset = -accumulated;
      accumulated += strokeLength;
      return {
        ...item,
        value,
        color,
        strokeLength,
        dashOffset,
        sharePct: total > 0 ? Math.round(fraction * 100) : 0,
      };
    });

  return (
    <div className="donut-chart">
      <div className="donut-chart__svg-wrap">
        <svg viewBox="0 0 152 152" width="152" height="152" role="img" aria-label={`${centerLabel}: ${total}`}>
          <circle
            cx="76"
            cy="76"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="18"
          />
          <g transform="rotate(-90 76 76)">
            {segments
              .filter((seg) => seg.value > 0)
              .map((seg) => (
                <circle
                  key={seg.label}
                  cx="76"
                  cy="76"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={`${seg.strokeLength} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
          </g>
        </svg>
        <div className="donut-chart__center">
          <span className="donut-chart__total">{total.toLocaleString()}</span>
          <span className="donut-chart__caption">{centerLabel}</span>
        </div>
      </div>

      <div className="donut-chart__legend">
        {segments.map((seg) => (
          <div key={seg.label} className="donut-chart__legend-row">
            <span className="chart-bar-item__label">
              <span className="chart-bar-item__dot" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              <span>{seg.label}</span>
            </span>
            <span className="chart-bar-item__value">
              {seg.value.toLocaleString()} ({seg.sharePct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
