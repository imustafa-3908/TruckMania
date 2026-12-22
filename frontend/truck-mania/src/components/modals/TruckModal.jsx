import { useState } from 'react';
import { ArrowUpRight, CircleAlert, X } from 'lucide-react';
import { api } from '../../lib/api.js';

export default function TruckModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    unit: '',
    name: '',
    plate: '',
    mileage: '',
  });
  const [error, setError] = useState('');

  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api('/fleet/trucks', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      onSaved();
    } catch (submissionError) {
      setError(submissionError.message);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="form-modal small-modal">
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="modal-heading">
          <span className="eyebrow">FLEET GARAGE</span>
          <h2>Add a truck.</h2>
          <p>Start a service-ready record for a new unit.</p>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <label>
              Unit number
              <input
                placeholder="IGT-101"
                value={form.unit}
                onChange={update('unit')}
              />
            </label>
            <label>
              Plate
              <input
                placeholder="LES-4902"
                value={form.plate}
                onChange={update('plate')}
              />
            </label>
          </div>
          <label>
            Truck model
            <input
              placeholder="Hino 500 FM"
              value={form.name}
              onChange={update('name')}
            />
          </label>
          <label>
            Current mileage (km)
            <input
              type="number"
              min="0"
              placeholder="45000"
              value={form.mileage}
              onChange={update('mileage')}
            />
          </label>

          {error && (
            <div className="form-error">
              <CircleAlert size={15} />
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="button button-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-lime">
              Add to garage <ArrowUpRight size={15} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
