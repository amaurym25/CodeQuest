import { BADGES, type LearnerStats, earnedBadges } from "@/lib/gamification";

export function ProgressRing({ done, total, size = 92 }: { done: number; total: number; size?: number }) {
  const pct = total ? done / total : 0;
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${done} of ${total} lessons complete`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface2)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="url(#ringGrad)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c5ce7" />
            <stop offset="55%" stopColor="#4a90d9" />
            <stop offset="100%" stopColor="#ef6fb0" />
          </linearGradient>
        </defs>
      </svg>
      <div className="ring-label">
        <strong>{Math.round(pct * 100)}%</strong>
        <span>{done}/{total}</span>
      </div>
    </div>
  );
}

export function BadgeGrid({ stats, compact = false }: { stats: LearnerStats; compact?: boolean }) {
  const earned = earnedBadges(stats);
  const list = compact ? BADGES.filter((b) => earned.has(b.id)) : BADGES;
  if (compact && list.length === 0) {
    return <p className="muted">No badges yet — finish your first lesson to earn one.</p>;
  }
  return (
    <div className="badge-grid">
      {list.map((b) => {
        const has = earned.has(b.id);
        return (
          <div key={b.id} className={`badge ${has ? "earned" : "locked"}`} title={b.blurb}>
            <span className="badge-medal" style={has ? { background: b.color } : undefined}>{b.glyph}</span>
            <span className="badge-name">{b.name}</span>
            {!compact && <span className="badge-blurb">{has ? "Earned" : b.blurb}</span>}
          </div>
        );
      })}
    </div>
  );
}
