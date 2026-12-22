import { Fragment, useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { formatPKR } from '../lib/format.js';
import StatusBadge from './StatusBadge.jsx';
import EmptyState from './EmptyState.jsx';

export default function ShipmentTable({
  shipments,
  user,
  compact = false,
  onRefresh,
  emptyLabel = 'No shipments yet.',
}) {
  const [busyId, setBusyId] = useState('');
  const [openId, setOpenId] = useState(null);

  const advance = async (id, status) => {
    setBusyId(id);
    try {
      await api(`/shipments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      onRefresh?.();
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusyId('');
    }
  };

  const decide = async (id, decision) => {
    setBusyId(id);
    try {
      await api(`/shipments/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      onRefresh?.();
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusyId('');
    }
  };

  if (!shipments.length) return <EmptyState label={emptyLabel} />;

  return (
    <div className="shipment-table-wrap">
      <table className="shipment-table">
        <thead>
          <tr>
            <th>Shipment</th>
            <th>Lane</th>
            <th>Status</th>
            <th className="hide-mobile">Pickup</th>
            <th className="hide-mobile">Value</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {shipments.map((shipment) => (
            <Fragment key={shipment.id}>
            <tr>
              <td>
                <div className="shipment-id">
                  <span
                    className="lane-swatch"
                    style={{ background: shipment.color }}
                  />
                  <span>
                    <strong>TM-{shipment.id}</strong>
                    <small>{shipment.cargo}</small>
                  </span>
                </div>
              </td>
              <td>
                <div className="lane-cell">
                  <strong>{shipment.origin}</strong>
                  <span>→</span>
                  <strong>{shipment.destination}</strong>
                </div>
              </td>
              <td>
                <StatusBadge status={shipment.status} />
              </td>
              <td className="mono hide-mobile">{shipment.pickupDate}</td>
              <td className="mono hide-mobile">{formatPKR(shipment.value)}</td>
              <td>
                {shipment.canDecide ? (
                  <div className="row-actions">
                    <button
                      className="small-action accept"
                      onClick={() => decide(shipment.id, 'accept')}
                      disabled={busyId === shipment.id}
                    >
                      <Check size={14} /> Accept
                    </button>
                    <button
                      className="small-action decline"
                      onClick={() => decide(shipment.id, 'decline')}
                      disabled={busyId === shipment.id}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : shipment.nextStatus ? (
                  <button className="small-action accept" disabled={busyId === shipment.id}
                    onClick={() => advance(shipment.id, shipment.nextStatus)}>
                    {shipment.nextStatus === 'in_transit' ? 'Start trip' : 'Mark delivered'}
                  </button>
                ) : (
                  <button className="icon-button table-arrow" title="Details"
                    onClick={() => setOpenId(openId === shipment.id ? null : shipment.id)}>
                    <ArrowUpRight size={15} />
                  </button>
                )}
              </td>
            </tr>
            {openId === shipment.id && (
              <tr>
                <td colSpan={6}>
                  Weight: {shipment.weightKg === null ? '—' : `${shipment.weightKg.toLocaleString('en-PK')} kg`}
                  {' · '}Pickup: {shipment.pickupDate || '—'}{' · '}Notes: {shipment.notes || '—'}
                </td>
              </tr>
            )}
            </Fragment>
          ))}
        </tbody>
      </table>
      {!compact && (
        <div className="table-footer">
          <span>Showing {shipments.length} shipments</span>
          <span className="mono">LAST SYNC · JUST NOW</span>
        </div>
      )}
    </div>
  );
}
