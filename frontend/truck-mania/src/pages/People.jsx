import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';
import { api } from '../lib/api.js';
import { initials } from '../lib/format.js';

export default function People({ user }) {
  const data = useWorkspaceData(user);
  const [busy, setBusy] = useState('');

  const updateDriver = async (id, driverLevel) => {
    setBusy(id);
    try {
      await api(`/fleet/drivers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ driverLevel }),
      });
      data.refresh();
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusy('');
    }
  };

  const decide = async (id, decision) => {
    try {
      await api(`/enrollments/${id}/decision`, { method: 'POST', body: JSON.stringify({ decision }) });
      data.refresh();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const invite = () => {
    window.location.href = `mailto:?subject=Join us on TruckMania&body=${encodeURIComponent(
      `Sign up at ${window.location.origin}, choose "I drive a truck" and select ${data.fleet?.name || 'our fleet'}.`,
    )}`;
  };

  return (
    <>
      <PageHeading
        eyebrow="PEOPLE"
        title="The people behind every mile."
        sub="Manage enrollment, capability, and assignments without losing the human detail."
        action={
          <button className="button button-dark" onClick={invite}>
            <Plus size={16} /> Invite a teammate
          </button>
        }
      />

      <div className="panel people-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">FLEET ROSTER</span>
            <h2>{data.drivers.length} active people</h2>
          </div>
          <div className="people-legend">
            <span>
              <i className="legend-dot green" />
              Active
            </span>
            <span>
              <i className="legend-dot amber" />
              Pending
            </span>
          </div>
        </div>

        <div className="people-list">
          {data.drivers.map((driver) => (
            <div className="person-row" key={driver.id}>
              <div className="person-main">
                <div className="person-avatar">
                  {driver.avatar || initials(driver.fullName)}
                </div>
                <div>
                  <strong>{driver.fullName}</strong>
                  <span>{driver.email}</span>
                </div>
              </div>
              <span
                className={`person-status ${
                  driver.status === 'pending' ? 'pending' : ''
                }`}
              >
                <span />
                {driver.status === 'pending' ? 'Pending approval' : 'Active'}
              </span>
              {driver.status === 'pending' ? (
                <div className="row-actions">
                  {user.role === 'fleet_company' && (
                    <>
                      <button className="small-action accept" onClick={() => decide(driver.enrollmentId, 'accepted')}>Approve</button>
                      <button className="small-action decline" onClick={() => decide(driver.enrollmentId, 'declined')}>Decline</button>
                    </>
                  )}
                </div>
              ) : (
                <select
                  className="level-select"
                  value={driver.driverLevel || 'Newbie'}
                  onChange={(event) => updateDriver(driver.id, event.target.value)}
                  disabled={busy === driver.id || !['fleet_company', 'admin'].includes(user.role)}
                >
                  <option>Newbie</option>
                  <option>Professional</option>
                  <option>Lead driver</option>
                  <option>Dispatcher</option>
                </select>
              )}
              <a className="icon-button" href={`mailto:${driver.email}`} title="Email">
                <ArrowUpRight size={15} />
              </a>
            </div>
          ))}
          {!data.drivers.length && (
            <EmptyState label="No drivers are connected to this fleet yet." />
          )}
        </div>
      </div>
    </>
  );
}
