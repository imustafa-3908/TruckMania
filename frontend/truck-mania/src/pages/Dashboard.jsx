import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [loads, setLoads] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [dispatches, setDispatches] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/loads').then((r) => setLoads(r.data)).catch(() => {}),
      api.get('/fleet/trucks').then((r) => setTrucks(r.data)).catch(() => {}),
      api.get('/dispatches').then((r) => setDispatches(r.data)).catch(() => {}),
    ]);
  }, []);

  const availableTrucks = trucks.filter((t) => t.status === 'Available').length;
  const blockedTrucks = trucks.filter((t) => t.compliance?.dispatchBlocked).length;
  const activeTrips = dispatches.filter((d) => d.load_status !== 'Delivered' && d.load_status !== 'Closed').length;

  return (
    <div>
      <div className="grid-4">
        <div className="card">
          <div className="kpi-label">Total Loads</div>
          <div className="kpi-val">{loads.length}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Available Trucks</div>
          <div className="kpi-val">{availableTrucks} / {trucks.length}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Active Dispatches</div>
          <div className="kpi-val">{activeTrips}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Compliance Blocks</div>
          <div className="kpi-val" style={{ color: blockedTrucks ? 'var(--danger)' : 'var(--ok)' }}>
            {blockedTrucks}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Recent Freight Loads</h3>
        <table>
          <thead>
            <tr>
              <th>Corridor</th>
              <th>Cargo</th>
              <th>Weight</th>
              <th>Suggested Rate</th>
              <th>Bids</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loads.slice(0, 8).map((l) => (
              <tr key={l.id}>
                <td>{l.origin} → {l.destination}</td>
                <td>{l.cargo_type}</td>
                <td>{l.weight_tons} t</td>
                <td>PKR {Number(l.suggested_rate).toLocaleString()}</td>
                <td>{l.bids?.length || 0}</td>
                <td><StatusBadge value={l.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
