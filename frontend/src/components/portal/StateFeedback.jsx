import { AlertCircle, Inbox, Info } from 'lucide-react';

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <h3 className="state-box__title">{message}</h3>
      <p className="state-box__desc">Preparing the latest workspace data.</p>
    </div>
  );
}

export function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action = null,
}) {
  return (
    <div className="state-box">
      <div className="state-box__icon">
        <Inbox size={22} aria-hidden="true" />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__desc">{description}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) {
    return null;
  }
  return (
    <div className="alert-banner alert-banner--error" role="alert">
      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function InfoBanner({ message }) {
  if (!message) {
    return null;
  }
  return (
    <div className="alert-banner alert-banner--info">
      <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
