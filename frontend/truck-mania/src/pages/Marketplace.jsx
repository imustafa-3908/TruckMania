import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function Marketplace() {
  const { user } = useAuth();
  const [loads, setLoads] = useState([]);
  const [bidRates, setBidRates] = useState({});
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    cargo_type: 'FMCG Pallets',
    weight_tons: 18,
    dimensions: '40ft',
    required_truck_type: 'Trailer 40ft',
    distance_km: 380,
  });

  const loadAll = () => api.get('/loads').then((r) => setLoads(r.data));

  useEffect(() => {
    loadAll();
  }, []);

  const createLoad = async (e) => {
    e.preventDefault();
    await api.post('/loads', form);
    setForm({ ...form, origin: '', destination: '' });
    loadAll();
  };

  const submitBid = async (loadId) => {
    const rate = bidRates[loadId];
    if (!rate) return;
    await api.post(`/loads/${loadId}/bids`, { offered_rate: Number(rate) });
    loadAll();
  };

  const awardBid = async (loadId, bidId) => {
    await api.post(`/loads/${loadId}/bids/${bidId}/award`);
    loadAll();
  };

  return (
    <div className="grid-2">
      {['shipper', 'admin', 'operations_manager'].includes(user?.role) && (
        <form className="card" onSubmit={createLoad}>
          <h3 style={{ marginTop: 0 }}>Post New Load</h3>
          <input
            placeholder="Origin (e.g., Lahore)"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            required
          />
          <input
            placeholder="Destination (e.g., Karachi)"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            required
          />
          <input
            placeholder="Cargo Type"
            value={form.cargo_type}
            onChange={(e) => setForm({ ...form, cargo_type: e.target.value })}
            required
          />
          <select
            value={form.required_truck_type}
            onChange={(e) => setForm({ ...form, required_truck_type: e.target.value })}
          >
            <option>Flatbed</option>
            <option>Box Truck</option>
            <option>Refrigerated</option>
            <option>Trailer 40ft</option>
            <option>Dumper</option>
          </select>
          <input
            type="number"
            step="0.5"
            placeholder="Weight (tons)"
            value={form.weight_tons}
            onChange={(e) => setForm({ ...form, weight_tons: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Distance (km)"
            value={form.distance_km}
            onChange={(e) => setForm({ ...form, distance_km: e.target.value })}
            required
          />
          <button className="btn" type="submit">Publish Load</button>
        </form>
      )}

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ marginTop: 0 }}>Active Freight Marketplace</h3>
        {loads.map((load) => (
          <div
            key={load.id}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: 14,
              marginBottom: 12,
              background: 'var(--panel-2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong>{load.origin} → {load.destination}</strong> · {load.cargo_type} ({load.weight_tons}t, {load.required_truck_type})
                <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
                  Suggested rate: PKR {Number(load.suggested_rate).toLocaleString()} · {load.distance_km} km
                </div>
              </div>
              <StatusBadge value={load.status} />
            </div>

            {user?.role === 'fleet_company' && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10, maxWidth: 340 }}>
                <input
                  type="number"
                  placeholder="Your bid (PKR)"
                  style={{ marginBottom: 0 }}
                  value={bidRates[load.id] || ''}
                  onChange={(e) => setBidRates({ ...bidRates, [load.id]: e.target.value })}
                />
                <button className="btn" type="button" onClick={() => submitBid(load.id)}>Bid</button>
              </div>
            )}

            {load.bids?.length > 0 && (
              <table style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>Fleet</th>
                    <th>Rating</th>
                    <th>Bid Rate</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {load.bids.map((b) => (
                    <tr key={b.id}>
                      <td>{b.fleet_name || 'Fleet'}</td>
                      <td>{b.rating ?? '—'}</td>
                      <td>PKR {Number(b.offered_rate).toLocaleString()}</td>
                      <td><StatusBadge value={b.status} /></td>
                      <td>
                        {load.status !== 'Assigned' && b.status === 'Pending' && (
                          <button className="btn-ghost" onClick={() => awardBid(load.id, b.id)}>
                            Award
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
