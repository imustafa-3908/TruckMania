import { ArrowUpRight, Bell, Check, CircleDot } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';
import { api } from '../lib/api.js';
import { formatTime } from '../lib/format.js';

export default function NotificationsPanel({ user }) {
  const data = useWorkspaceData(user);

  const markRead = async (id) => {
    await api(`/notifications/${id}/read`, { method: 'PATCH' });
    data.refresh();
  };

  const markAllRead = async () => {
    const unread = data.notifications.filter((n) => !n.read);
    await Promise.all(
      unread.map((n) => api(`/notifications/${n.id}/read`, { method: 'PATCH' })),
    );
    data.refresh();
  };

  return (
    <>
      <PageHeading
        eyebrow="NOTIFICATIONS"
        title="The updates that matter."
        sub="Enrollment requests, lane changes, and garage alerts in one place."
        action={
          <button className="button button-dark" onClick={markAllRead}>
            <Check size={16} /> Mark all read
          </button>
        }
      />

      <div className="notification-stack">
        {data.notifications.map((notification) => (
          <div
            className={`notification-card ${notification.read ? 'read' : ''}`}
            key={notification.id}
          >
            <div className={`notification-large-icon ${notification.type}`}>
              <Bell size={17} />
            </div>
            <div className="notification-content">
              <div className="notification-topline">
                <span className="panel-kicker">
                  {notification.type.toUpperCase()}
                </span>
                <span className="mono">
                  {formatTime(notification.createdAt)}
                </span>
              </div>
              <h3>{notification.title}</h3>
              <p>{notification.body}</p>
            </div>
            {!notification.read && (
              <button
                className="notification-read"
                onClick={() => markRead(notification.id)}
                aria-label="Mark as read"
              >
                <CircleDot size={16} />
              </button>
            )}
          </div>
        ))}
        {!data.notifications.length && (
          <div className="panel">
            <EmptyState label="You are all caught up." />
          </div>
        )}
      </div>
    </>
  );
}
