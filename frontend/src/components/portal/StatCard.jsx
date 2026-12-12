import IconResolver from '../common/IconResolver';

export default function StatCard({ label, value, trend, icon = 'Briefcase' }) {
  return (
    <article className="portal-stat-card">
      <div>
        <div className="portal-stat-card__label">{label}</div>
        <div className="portal-stat-card__value">{value}</div>
        {trend && <div className="portal-stat-card__trend">{trend}</div>}
      </div>
      <div className="portal-stat-card__icon">
        <IconResolver name={icon} size={20} />
      </div>
    </article>
  );
}
