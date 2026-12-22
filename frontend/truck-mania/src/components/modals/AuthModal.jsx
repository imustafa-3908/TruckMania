import { useEffect, useState } from 'react';
import { ArrowUpRight, CircleAlert, CircleDot, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import Brand from '../Brand.jsx';

export default function AuthModal({
  mode: initialMode = 'login',
  open = true,
  onClose,
  onLogin,
}) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('shipper');
  const [fleets, setFleets] = useState([]);
  const [personalTruck, setPersonalTruck] = useState(false);
  const [form, setForm] = useState({
    login: '',
    password: '',
    companyName: '',
    fullName: '',
    username: '',
    email: '',
    phone: '',
    fleetId: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (mode === 'signup') {
      api('/fleets')
        .then((data) => setFleets(data.fleets || []))
        .catch(() => {});
    }
  }, [mode]);

  if (!open) return null;

  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data =
        mode === 'login'
          ? await api('/auth/login', {
              method: 'POST',
              body: JSON.stringify({
                email: form.login.trim(),
                login: form.login.trim(),
                password: form.password,
              }),
            })
          : await api('/auth/signup', {
              method: 'POST',
              body: JSON.stringify({
                full_name: form.fullName.trim(),
                fullName: form.fullName.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                phone: form.phone.trim() || null,
                password: form.password,
                role,
                companyName: form.companyName.trim(),
                fleetId: role === 'dispatcher' || (role === 'driver' && !personalTruck) ? form.fleetId : null,
                personalTruck,
              }),
            });

      if (data.token) {
        localStorage.setItem('tm_token', data.token);
      }
      onLogin(data.user, data.message);
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="auth-modal">
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="auth-brand">
          <Brand />
          <span className="eyebrow">WORKSPACE ACCESS</span>
        </div>

        <div className="auth-heading">
          <h2>
            {mode === 'login' ? 'Welcome back.' : 'Put your next move in motion.'}
          </h2>
          <p>
            {mode === 'login'
              ? 'Sign in to your TruckMania control tower.'
              : 'Create an account for the way you move freight.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => setMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => setMode('signup')}
          >
            Create account
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === 'login' ? (
            <>
              <label>
                Email or username
                <input
                  value={form.login}
                  onChange={update('login')}
                  autoComplete="username"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={form.password}
                  onChange={update('password')}
                  autoComplete="current-password"
                />
              </label>
            </>
          ) : (
            <>
              <div className="form-grid">
                <label>
                  Full name
                  <input
                    placeholder="Ahmed Khan"
                    value={form.fullName}
                    onChange={update('fullName')}
                  />
                </label>
                <label>
                  Username
                  <input
                    placeholder="ahmed.khan"
                    value={form.username}
                    onChange={update('username')}
                  />
                </label>
              </div>
              <label>
                Email
                <input
                  type="email"
                  placeholder="you@company.pk"
                  value={form.email}
                  onChange={update('email')}
                />
              </label>
              <label>
                Phone <span className="optional">optional</span>
                <input
                  placeholder="+92 300 1234567"
                  value={form.phone}
                  onChange={update('phone')}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={update('password')}
                />
              </label>
              <label>
                How will you use TruckMania?
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  <option value="shipper">I ship freight</option>
                  <option value="fleet_company">I manage a fleet</option>
                  <option value="dispatcher">I dispatch a fleet</option>
                  <option value="driver">I drive a truck</option>
                  <option value="trucks">I operate trucks</option>
                </select>
              </label>
              {role === 'fleet_company' && (
                <label>
                  Company name
                  <input placeholder="Indus Goods Transport" value={form.companyName} onChange={update('companyName')} />
                </label>
              )}
              {role === 'dispatcher' && (
                <label>
                  Fleet you dispatch for (the owner must approve)
                  <select value={form.fleetId} onChange={update('fleetId')}>
                    <option value="">Choose a fleet…</option>
                    {fleets.map((fleet) => <option key={fleet.id} value={fleet.id}>{fleet.name}</option>)}
                  </select>
                </label>
              )}
              {role === 'driver' && (
                <div className="driver-enroll">
                  <label>
                    Enrollment path
                    <select
                      value={personalTruck ? 'personal' : form.fleetId || ''}
                      onChange={(event) => {
                        const val = event.target.value;
                        setPersonalTruck(val === 'personal');
                        setForm({ ...form, fleetId: val === 'personal' ? '' : val });
                      }}
                    >
                      <option value="">Choose a fleet…</option>
                      {fleets.map((fleet) => (
                        <option value={fleet.id} key={fleet.id}>
                          {fleet.name}
                        </option>
                      ))}
                      <option value="personal">Personal truck</option>
                    </select>
                  </label>
                  <small>
                    {personalTruck
                      ? 'You will operate as a driver with a personal truck.'
                      : 'The selected fleet and admin will receive an enrollment notification.'}
                  </small>
                </div>
              )}
            </>
          )}

          {error && (
            <div className="form-error">
              <CircleAlert size={15} />
              {error}
            </div>
          )}

          <button className="button button-lime button-full" disabled={busy}>
            {busy
              ? 'Working…'
              : mode === 'login'
                ? 'Enter workspace'
                : 'Create my account'}{' '}
            <ArrowUpRight size={16} />
          </button>
        </form>

        <div className="auth-legal">
          By continuing, you agree to TruckMania’s operating terms.
        </div>
      </div>
    </div>
  );
}
