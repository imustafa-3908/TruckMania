import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export default function JoinFleet() {
  const [fleets, setFleets] = useState([]);
  const [id, setId] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { api('/fleets').then((d) => setFleets(d.fleets)).catch(() => {}); }, []);

  const send = () => api('/enrollments/choice', { method: 'POST', body: JSON.stringify({ choice: 'fleet_company', targetCompanyId: id }) })
    .then(() => setMessage('Request sent. The fleet owner must approve it.'))
    .catch((e) => setMessage(e.message));

  return (
    <div className="panel settings-form">
      <label>Join a fleet
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Choose a fleet…</option>
          {fleets.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </label>
      <button className="button button-dark" disabled={!id} onClick={send}>Send request</button>
      {message && <p>{message}</p>}
    </div>
  );
}
