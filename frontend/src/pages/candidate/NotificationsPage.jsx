import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import CandidateLayout from '../../layouts/CandidateLayout';
import StatusBadge from '../../components/portal/StatusBadge';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/portal/StateFeedback';
import { getApiErrorMessage } from '../../services/apiClient';
import { candidateService } from '../../services/candidateService';
import { useToast } from '../../context/ToastContext';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    candidateService
      .getNotifications()
      .then((list) => {
        if (!active) return;
        setItems(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load notifications.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const markAllRead = async () => {
    try {
      await candidateService.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      showSuccess('All notifications marked as read.');
    } catch (err) {
      showError(getApiErrorMessage(err, 'Unable to update notifications.'));
    }
  };

  return (
    <CandidateLayout
      pageTitle="Notifications"
      pageSubtitle="Stay informed about application updates and hiring stages."
    >
      <ErrorBanner message={error} />

      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Activity Feed</h2>
            <p className="panel-card__subtitle">
              {items.filter((i) => !i.read).length} unread notifications
            </p>
          </div>
          {items.length > 0 && (
            <button type="button" className="btn btn--secondary btn--sm" onClick={markAllRead}>
              <CheckCheck size={15} aria-hidden="true" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>

        {loading ? (
          <LoadingState message="Loading notifications..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="You are all caught up"
            description="New recruiter updates and application alerts will appear here."
          />
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid var(--cn-slate-200)',
                  backgroundColor: item.read ? 'var(--cn-white)' : 'var(--cn-ice-50)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div className="portal-stat-card__icon">
                    <Bell size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--cn-navy-900)' }}>{item.title}</div>
                    <p style={{ fontSize: '0.89rem', color: 'var(--cn-slate-600)', marginTop: 3 }}>
                      {item.message}
                    </p>
                    <span style={{ fontSize: '0.78rem', color: 'var(--cn-slate-500)' }}>
                      {item.createdAt ? String(item.createdAt).slice(0, 10) : ''}
                    </span>
                  </div>
                </div>
                <StatusBadge status={item.type} />
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateLayout>
  );
}
