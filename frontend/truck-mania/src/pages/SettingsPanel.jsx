import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import JoinFleet from '../components/JoinFleet.jsx';
import PageHeading from '../components/PageHeading.jsx';
import { api } from '../lib/api.js';
import { ROLE_META } from '../lib/constants.js';
import { initials } from '../lib/format.js';

export default function SettingsPanel({ user, onUserChange }) {
  const [form, setForm] = useState({
    fullName: user.fullName || '',
    username: user.username || '',
    email: user.email || '',
    phone: user.phone || '',
    avatar: user.avatar || '',
    password: '',
  });
  const [state, setState] = useState({ busy: false, message: '', error: '' });

  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const save = async (event) => {
    event.preventDefault();
    setState({ busy: true, message: '', error: '' });
    try {
      const data = await api('/profile', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      onUserChange(data.user);
      setForm((current) => ({ ...current, password: '' }));
      setState({ busy: false, message: data.message, error: '' });
    } catch (error) {
      setState({ busy: false, message: '', error: error.message });
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="PROFILE SETTINGS"
        title="Make it yours."
        sub="Your details stay with you across every shipment, truck, and team."
      />

      {user.role === 'dispatcher' && !user.companyId && <JoinFleet />}
      <div className="settings-layout">
        <div className="panel profile-card">
          <div className="profile-large-avatar">
            {form.avatar || initials(form.fullName)}
          </div>
          <div>
            <span className="panel-kicker">ACCOUNT</span>
            <h2>{user.fullName}</h2>
            <p>{user.email}</p>
            <span className="role-chip">
              <ShieldCheck size={13} /> {ROLE_META[user.role]?.label}
            </span>
          </div>
        </div>

        <form className="panel settings-form" onSubmit={save}>
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">PERSONAL DETAILS</span>
              <h2>Profile information</h2>
            </div>
            <LockKeyhole size={18} />
          </div>

          <div className="form-grid">
            <label>
              Display name
              <input value={form.fullName} onChange={update('fullName')} />
            </label>
            <label>
              Username
              <input value={form.username} onChange={update('username')} />
            </label>
          </div>
          <label>
            Email address
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
            />
          </label>
          <label>
            Phone number
            <input
              value={form.phone}
              onChange={update('phone')}
              placeholder="+92 300 1234567"
            />
          </label>
          <label>
            Profile initials{' '}
            <span className="optional">used until a photo is uploaded</span>
            <input
              value={form.avatar}
              onChange={update('avatar')}
              maxLength={2}
            />
          </label>

          <div className="settings-divider" />

          <div className="panel-heading">
            <div>
              <span className="panel-kicker">SECURITY</span>
              <h2>Change password</h2>
            </div>
          </div>
          <label>
            New password
            <input
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="Leave blank to keep current password"
            />
          </label>

          {state.message && (
            <div className="form-success">
              <CheckCircle2 size={15} /> {state.message}
            </div>
          )}
          {state.error && (
            <div className="form-error">
              <CircleAlert size={15} /> {state.error}
            </div>
          )}

          <button className="button button-lime" disabled={state.busy}>
            {state.busy ? 'Saving…' : 'Save profile'} <ArrowUpRight size={15} />
          </button>
        </form>
      </div>
    </>
  );
}
