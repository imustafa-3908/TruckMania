import { useCallback, useEffect, useState } from 'react';
import PageHeading from '../components/PageHeading.jsx';
import { api } from '../lib/api.js';
import { ROLE_META } from '../lib/constants.js';

const details = (u) => {
  if (u.role === 'shipper') return `${u.sentTotal} shipments · ${u.sentOpen} open · ${u.sentActive} in load · ${u.sentDelivered} delivered`;
  if (u.role === 'admin') return 'Platform administrator';
  return `${u.delivered} delivered · ${u.inLoad} in load · ${u.trucks} trucks${u.company ? ` · ${u.company}` : ''}`;
};
const EMPTY = { fullName: '', username: '', email: '', password: '' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api('/admin/users').then((d) => setUsers(d.users)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const send = async (path, method, body) => {
    setError('');
    try {
      await api(path, { method, body: body && JSON.stringify(body) });
      if (method === 'POST') setForm(null);
    } catch (e) {
      setError(e.message);
    }
    load();
  };

  return (
    <>
      <PageHeading eyebrow="PEOPLE" title="Everyone on the platform." sub="Manage accounts and roles."
        action={<button className="button button-dark" onClick={() => setForm(form ? null : EMPTY)}>Add admin</button>} />
      {error && <div className="form-error">{error}</div>}
      {form && (
        <form className="panel settings-form" onSubmit={(e) => { e.preventDefault(); send('/admin/users', 'POST', form); }}>
          {[['fullName', 'Full name', 'text'], ['username', 'Username', 'text'], ['email', 'Email', 'email'], ['password', 'Password', 'password']].map(([key, label, type]) => (
            <label key={key}>{label}
              <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </label>
          ))}
          <button className="button button-lime">Create admin</button>
        </form>
      )}
      <div className="panel shipment-table-wrap">
        <table className="shipment-table">
          <thead><tr><th>Name</th><th>Role</th><th>Details</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.fullName}</strong><br /><small>{u.email}</small></td>
                <td>
                  <select className="level-select" value={u.role}
                    onChange={(e) => window.confirm(`Change ${u.fullName}'s role? Their active work may be released.`) && send(`/admin/users/${u.id}/role`, 'PATCH', { role: e.target.value })}>
                    {Object.entries(ROLE_META).map(([id, m]) => <option key={id} value={id}>{m.label}</option>)}
                  </select>
                </td>
                <td>{details(u)}</td>
                <td>
                  <button className="small-action decline"
                    onClick={() => window.confirm(`Permanently remove ${u.fullName} and their data?`) && send(`/admin/users/${u.id}`, 'DELETE')}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
