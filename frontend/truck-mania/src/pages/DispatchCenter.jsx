import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function DispatchCenter() {
  const [loads, setLoads] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState({});
  const [assignForm, setAssignForm] = useState({ load_id: '', truck_id: '', driver_id: '' });

  const refresh = () => {
    api.get('/loads').then((r) => setLoads(r.data));
    api.get('/fleet/trucks').then((r) => setTrucks(r.data));
    api.get('/fleet/drivers').then((r) => setDrivers(r.data));
    api.get('/dispatches').then((r) => setDispatches(r.data));
  };

  useEffect(() => {
    refresh();
  }, []);

  const assign = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/dispatches', assignForm);
      refresh();
    } catch (err) {
      const reasons = err.response?.data?.reasons;
      setError(reasons ? reasons.join(' | ') : err.response?.data?.error || 'Dispatch failed');
    }
  };

  const updateStatus = async (id, status) => {
    const recipient = status === 'Delivered' ? 'Warehouse Receiver' : undefined;
    await api.patch(`/dispatches/${id}/status`, { status, delivery_recipient: recipient });
    refresh();
  };

  const logFuel = async (id) => {
    await api.post(`/dispatches/${id}/expenses`, {
      expense_type: 'fuel',
      amount: 35000,
      fuel_liters: 130,
      description: 'Highway fuel top-up',
    });
    alert('Fuel expense logged');
  };

  return (
    <div className="grid-2">
      <form className="card" onSubmit={assign}>
        <h3 style={{ marginTop: 0 }}>Assign Dispatch</h3>
        {error && <div className="badge badge-danger" style={{ marginBottom: 10 }}>{error}</div>}
        <select
          value={assignForm.load_id}
          onChange={(e) => setAssignForm({ ...assignForm, load_id: e.target.value })}
          required
        >
          <option value="">Select Load</option>
          {loads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.origin} → {l.destination} ({l.weight_tons}t · {l.status})
            </option>
          ))}
        </select>
        <select
          value={assignForm.truck_id}
          onChange={(e) => setAssignForm({ ...assignForm, truck_id: e.target.value })}
          required
        >
          <option value="">Select Truck</option>
          {trucks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.registration_no} — {t.capacity_tons}t ({t.status})
            </option>
          ))}
        </select>
        <select
          value={assignForm.driver_id}
          onChange={(e) => setAssignForm({ ...assignForm, driver_id: e.target.value })}
          required
        >
          <option value="">Select Driver</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.full_name} ({d.shift_status})
            </option>
          ))}
        </select>
        <button className="btn" type="submit">Dispatch Trip</button>
      </form>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Live GPS Corridor Simulation</h3>
        {dispatches.map((d) => {
          const pct = progress[d.id] ?? (d.load_status === 'Delivered' ? 100 : 38);
          return (
            <div key={d.id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span><strong>{d.registration_no}</strong> · {d.origin} → {d.destination}</span>
                <span>{pct}%</span>
              </div>
              <div style={{ height: 8, background: 'var(--panel-2)', borderRadius: 999, overflow: 'hidden', marginTop: 6 }}>
                <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)' }} />
              </div>
              <button
                type="button"
                className="btn-ghost"
                style={{ marginTop: 6 }}
                onClick={() => setProgress({ ...progress, [d.id]: Math.min(100, pct + 20) })}
              >
                Simulate +20% GPS Ping
              </button>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ marginTop: 0 }}>Active & Completed Dispatches</h3>
        <table>
          <thead>
            <tr>
              <th>Route</th>
              <th>Truck</th>
              <th>Driver</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {dispatches.map((d) => (
              <tr key={d.id}>
                <td>{d.origin} → {d.destination}</td>
                <td>{d.registration_no}</td>
                <td>{d.driver_name}</td>
                <td><StatusBadge value={d.load_status} /></td>
                <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="btn-ghost" onClick={() => updateStatus(d.id, 'In Transit')}>In Transit</button>
                  <button className="btn-ghost" onClick={() => updateStatus(d.id, 'Delivered')}>Deliver</button>
                  <button className="btn-ghost" onClick={() => logFuel(d.id)}>+Fuel</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
