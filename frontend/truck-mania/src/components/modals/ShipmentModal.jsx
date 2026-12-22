import { useEffect, useState } from 'react';
import { ArrowUpRight, CircleAlert, X } from 'lucide-react';
import { api } from '../../lib/api.js';

export default function ShipmentModal({
  open = true,
  onClose,
  onCreated,
}) {
  const [fleets, setFleets] = useState([]);
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    cargoType: '',
    weightKg: '',
    pickupDate: '',
    declaredValue: '',
    fleetId: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      api('/fleets')
        .then((data) => setFleets(data.fleets || []))
        .catch(() => {});
    }
  }, [open]);

  if (!open) return null;

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/shipments', {
        method: 'POST',
        body: JSON.stringify({
          origin: form.origin.trim(),
          destination: form.destination.trim(),
          cargo_type: form.cargoType.trim(),
          weight_kg: form.weightKg ? Number(form.weightKg) : null,
          pickup_date: form.pickupDate || null,
          declared_value: form.declaredValue ? Number(form.declaredValue) : null,
          fleet_id: form.fleetId || null,
          posting_mode: form.fleetId ? 'direct_fleet' : 'public_marketplace',
          notes: form.notes.trim() || null,
        }),
      });
      onCreated?.(data.shipment);
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="auth-modal">
        <button type="button" className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="auth-heading">
          <span className="eyebrow">NEW SHIPMENT</span>
          <h2>Put a lane in motion.</h2>
          <p>Tell the network what needs moving. You can choose a fleet or let the right carrier find you.</p>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <label>
              Origin
              <input placeholder="Karachi" value={form.origin} onChange={update('origin')} required />
            </label>
            <label>
              Destination
              <input placeholder="Lahore" value={form.destination} onChange={update('destination')} required />
            </label>
          </div>

          <div className="form-grid">
            <label>
              Cargo
              <input placeholder="Cotton bales" value={form.cargoType} onChange={update('cargoType')} required />
            </label>
            <label>
              Weight (kg)
              <input type="number" min="0" placeholder="12000" value={form.weightKg} onChange={update('weightKg')} />
            </label>
          </div>

          <div className="form-grid">
            <label>
              Pickup date
              <input type="date" value={form.pickupDate} onChange={update('pickupDate')} />
            </label>
            <label>
              Declared value (PKR)
              <input type="number" min="0" placeholder="850000" value={form.declaredValue} onChange={update('declaredValue')} />
            </label>
          </div>

          <label>
            How should this lane be posted?
            <select value={form.fleetId} onChange={update('fleetId')}>
              <option value="">Public marketplace — let any eligible carrier choose</option>
              {fleets.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Notes <span className="optional">optional</span>
            <textarea
              placeholder="Temperature, dock hours, or special handling details"
              value={form.notes}
              onChange={update('notes')}
            />
          </label>

          {error && (
            <div className="form-error">
              <CircleAlert size={15} />
              {error}
            </div>
          )}

          <button className="button button-lime button-full" disabled={busy}>
            {busy ? 'Posting…' : 'Post shipment'} <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
