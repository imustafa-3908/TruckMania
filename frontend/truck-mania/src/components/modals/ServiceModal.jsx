import { useState } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { api } from '../../lib/api.js';

export default function ServiceModal({ trucks, truckId, onClose, onSaved }) {
  const [form, setForm] = useState({ truckId: truckId || trucks[0]?.id || '', serviceType: '', cost: '', notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/fleet/trucks/${form.truckId}/maintenance`, { method: 'POST', body: JSON.stringify(form) });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="form-modal small-modal">
        <button type="button" className="modal-close" onClick={onClose}><X size={18} /></button>
        <div className="modal-heading"><h2>Log service.</h2></div>
        <form onSubmit={submit}>
          <label>Truck
            <select value={form.truckId} onChange={update('truckId')} required>
              {trucks.map((t) => <option key={t.id} value={t.id}>{t.unit} · {t.plate}</option>)}
            </select>
          </label>
          <label>Service type<input placeholder="Engine oil change" value={form.serviceType} onChange={update('serviceType')} required /></label>
          <label>Cost (PKR)<input type="number" min="0" placeholder="18500" value={form.cost} onChange={update('cost')} /></label>
          <label>Notes<input placeholder="Workshop in Rawalpindi" value={form.notes} onChange={update('notes')} /></label>
          {error && <div className="form-error"><CircleAlert size={15} />{error}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-ghost" onClick={onClose}>Cancel</button>
            <button className="button button-lime" disabled={busy || !form.truckId}>Save record</button>
          </div>
        </form>
      </div>
    </div>
  );
}
