import { useState } from 'react';
import { Check, CircleAlert, Plus } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import ServiceModal from '../components/modals/ServiceModal.jsx';
import { formatPKR } from '../lib/format.js';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';

export default function Maintenance({ user }) {
  const data = useWorkspaceData(user);
  const [modal, setModal] = useState(false);

  return (
    <>
      <PageHeading
        eyebrow="MAINTENANCE"
        title="A healthier garage is a better business."
        sub="Turn service history into fewer surprises on the road."
        action={
          <button
            className="button button-lime"
            onClick={() => (data.trucks.length ? setModal(true) : window.alert('Add a truck in Fleet garage first.'))}
          >
            <Plus size={16} /> Log service
          </button>
        }
      />

      <div className="maintenance-layout">
        <div className="panel panel-wide maintenance-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">SERVICE LOG</span>
              <h2>Recent garage activity</h2>
            </div>
            <span className="mono">{data.maintenance.length} RECORDS</span>
          </div>

          <div className="maintenance-list">
            {data.maintenance.map((record) => {
              const truck = data.trucks.find((item) => item.id === record.truckId);
              const dateParts = record.date.split(' ');
              return (
                <div className="maintenance-row" key={record.id}>
                  <div className="maintenance-date">
                    <strong>{dateParts[1] || '—'}</strong>
                    <small>{dateParts[0] || 'DATE'}</small>
                  </div>
                  <div className="maintenance-type">
                    <span
                      className={`maintenance-icon ${
                        record.status === 'Complete' ? 'complete' : 'due'
                      }`}
                    >
                      {record.status === 'Complete' ? (
                        <Check size={15} />
                      ) : (
                        <CircleAlert size={15} />
                      )}
                    </span>
                    <div>
                      <strong>{record.type}</strong>
                      <small>
                        {truck?.unit || record.truckId} · {record.note}
                      </small>
                    </div>
                  </div>
                  <span
                    className={`maintenance-status ${
                      record.status === 'Complete' ? 'complete' : 'due'
                    }`}
                  >
                    {record.status}
                  </span>
                  <strong className="maintenance-cost">{formatPKR(record.cost)}</strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="garage-note">
          <img src="/maintenance.svg" alt="Mechanic working on a truck" />
          <div>
            <span className="panel-kicker">GARAGE NOTE</span>
            <h3>
              Prevent the
              <br />
              <em>unplanned stop.</em>
            </h3>
            <p>
              Keeping service history close to dispatch gives your team a head
              start on every lane.
            </p>
          </div>
        </div>
      </div>
      {modal && (
        <ServiceModal trucks={data.trucks} onClose={() => setModal(false)}
          onSaved={() => { setModal(false); data.refresh(); }} />
      )}
    </>
  );
}
