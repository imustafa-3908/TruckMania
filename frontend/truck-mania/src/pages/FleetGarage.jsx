import { useState } from 'react';
import { ArrowUpRight, Camera, Gauge, MapPin, Plus } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TruckModal from '../components/modals/TruckModal.jsx';
import ServiceModal from '../components/modals/ServiceModal.jsx';
import { api } from '../lib/api.js';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';

export default function FleetGarage({ user }) {
  const data = useWorkspaceData(user);
  const [modal, setModal] = useState(false);
  const [serviceFor, setServiceFor] = useState(null);

  const addPhoto = async (id) => {
    const url = window.prompt('Paste a photo link (https://…)');
    if (!url) return;
    try {
      await api(`/fleet/trucks/${id}/photos`, { method: 'POST', body: JSON.stringify({ url }) });
      data.refresh();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const readyCount = Math.max(
    0,
    data.trucks.filter((t) => t.status !== 'Maintenance').length,
  );
  const readyPct = data.trucks.length
    ? (readyCount / data.trucks.length) * 100
    : 0;

  return (
    <>
      <PageHeading
        eyebrow="FLEET GARAGE"
        title="Your fleet, under the hood."
        sub="Keep every unit road-ready, assigned, and earning."
        action={
          <button
            className="button button-lime"
            onClick={() => setModal(true)}
          >
            <Plus size={16} /> Add truck
          </button>
        }
      />

      <div className="garage-summary">
        <div>
          <span className="panel-kicker">FLEET HEALTH</span>
          <strong>{data.fleet?.name || 'My trucks'}</strong>
          <small>
            {data.trucks.length} tracked units · {data.drivers.length} people
          </small>
        </div>
        <div className="health-meter">
          <div>
            <span>Road-ready</span>
            <strong>
              {readyCount} / {data.trucks.length || 0}
            </strong>
          </div>
          <span className="meter-track">
            <i style={{ width: `${readyPct}%` }} />
          </span>
        </div>
      </div>

      <div className="truck-grid">
        {data.trucks.map((truck) => (
          <div className="truck-card" key={truck.id}>
            <div className="truck-photo">
              <img src={truck.image || '/fleet.svg'} alt={truck.name} />
              <span
                className={`truck-status ${
                  truck.status === 'Maintenance'
                    ? 'maintenance'
                    : truck.status === 'On route'
                      ? 'onroute'
                      : ''
                }`}
              >
                <span />
                {truck.status}
              </span>
              <button className="photo-button" title="Add photo" onClick={() => addPhoto(truck.id)}>
                <Camera size={14} />
              </button>
            </div>
            <div className="truck-card-body">
              <div className="truck-title">
                <div>
                  <span className="mono">{truck.unit}</span>
                  <h3>{truck.name}</h3>
                </div>
                <button className="icon-button" title="Log service" onClick={() => setServiceFor(truck.id)}>
                  <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="truck-meta">
                <span>
                  <MapPin size={13} />
                  {truck.plate}
                </span>
                <span>
                  <Gauge size={13} />
                  {truck.mileage}
                </span>
              </div>
            </div>
          </div>
        ))}
        {!data.trucks.length && (
          <EmptyState label="No trucks in this fleet yet." />
        )}
      </div>

      {serviceFor && (
        <ServiceModal trucks={data.trucks} truckId={serviceFor} onClose={() => setServiceFor(null)}
          onSaved={() => { setServiceFor(null); data.refresh(); }} />
      )}
      {modal && (
        <TruckModal
          onClose={() => setModal(false)}
          onSaved={() => {
            setModal(false);
            data.refresh();
          }}
        />
      )}
    </>
  );
}
