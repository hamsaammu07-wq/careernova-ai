const STATUS_VARIANT = {
  ACTIVE: 'green',
  VERIFIED: 'green',
  SELECTED: 'green',
  OFFERED: 'green',
  SHORTLISTED: 'blue',
  INTERVIEW: 'blue',
  APPLIED: 'blue',
  UNDER_REVIEW: 'amber',
  REVIEWING: 'amber',
  PENDING: 'amber',
  CLOSED: 'slate',
  SUSPENDED: 'red',
  REJECTED: 'red',
};

export default function StatusBadge({ status }) {
  const normalized = String(status || 'PENDING').toUpperCase();
  const variant = STATUS_VARIANT[normalized] || 'slate';
  return <span className={`status-badge status-badge--${variant}`}>{normalized}</span>;
}
