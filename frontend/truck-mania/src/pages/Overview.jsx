import { ArrowUpRight, Bell, Boxes, ClipboardList, Gauge, Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import ShipmentModal from '../components/modals/ShipmentModal.jsx';
import PageHeading from '../components/PageHeading.jsx';
import MetricCard from '../components/MetricCard.jsx';
import ShipmentTable from '../components/ShipmentTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';
import { ROLE_META } from '../lib/constants.js';
import { formatTime, formatPKR } from '../lib/format.js';

export default function Overview({ user, onNavigate }) {
  const data = useWorkspaceData(user);
  const [modal, setModal] = useState(false);
  const meta = ROLE_META[user.role] || ROLE_META.shipper;
  const openLoads = data.shipments.filter((s) =>
    ['Awaiting fleet', 'Open marketplace'].includes(s.status),
  ).length;
  const activeLoads = data.shipments.filter((s) =>
    ['In transit', 'Accepted by fleet', 'Driver assigned'].includes(s.status),
  ).length;
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageHeading
        eyebrow={meta.eyebrow}
        title={meta.title}
        sub={meta.sub}
        action={
          user.role === 'shipper' ? (
            <button
              className="button button-lime"
              onClick={() => setModal(true)}
            >
              <Plus size={16} /> New shipment
            </button>
          ) : (
            <button
              className="button button-dark"
              onClick={() => onNavigate('shipments')}
            >
              <ClipboardList size={16} /> Open load board
            </button>
          )
        }
      />

      <div className="metric-grid">
        <MetricCard
          label={user.role === 'shipper' ? 'My shipments' : 'Visible loads'}
          value={data.shipments.length || '—'}
          delta={user.role === 'shipper' ? `${openLoads} open now` : `${openLoads} open now`}
          icon={Boxes}
          accent="lime"
        />
        <MetricCard
          label="In motion"
          value={activeLoads}
          delta="Across active lanes"
          icon={Gauge}
          accent="blue"
        />
        <MetricCard
          label="Unread updates"
          value={unread}
          delta="Needs your eyes"
          icon={Bell}
          accent="coral"
        />
        <MetricCard
          label={user.role === 'shipper' ? 'Freight value' : 'Delivered'}
          value={
            user.role === 'shipper'
              ? formatPKR(data.shipments.reduce((sum, s) => sum + (s.value || 0), 0))
              : data.shipments.filter((s) => s.status === 'Delivered').length
          }
          delta={user.role === 'shipper' ? 'Across your loads' : 'Completed trips'}
          icon={Zap}
          accent="lime"
        />
      </div>

      <div className="dashboard-grid">
        <div className="panel panel-wide">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">LIVE LANES</span>
              <h2>
                {user.role === 'shipper'
                  ? 'Your freight, in motion.'
                  : 'The board right now.'}
              </h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate('shipments')}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <ShipmentTable
            shipments={data.shipments.slice(0, 4)}
            user={user}
            compact
            onRefresh={data.refresh}
          />
        </div>

        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">RECENT PULSE</span>
              <h2>What needs you</h2>
            </div>
            <button className="icon-button" onClick={() => onNavigate('notifications')}>
              <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="activity-list">
            {data.notifications.slice(0, 4).map((notification) => (
              <div className="activity-item" key={notification.id}>
                <span className={`activity-icon ${notification.type}`}>
                  <Bell size={14} />
                </span>
                <span>
                  <strong>{notification.title}</strong>
                  <small>{notification.body}</small>
                  <em>{formatTime(notification.createdAt)}</em>
                </span>
              </div>
            ))}
            {!data.notifications.length && (
              <EmptyState label="You are all caught up." />
            )}
          </div>
        </div>
      </div>
      {modal && <ShipmentModal onClose={() => setModal(false)} onCreated={data.refresh} />}
    </>
  );
}
