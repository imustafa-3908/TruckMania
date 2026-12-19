import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  'shipper',
  'fleet_company',
  'dispatcher',
  'driver',
  'operations_manager',
  'finance_officer',
  'admin',
];

export default function Login() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'shipper',
    phone: '',
    company_name: '',
    company_type: 'shipper',
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form className="card" style={{ width: '100%', maxWidth: 420 }} onSubmit={onSubmit}>
        <div className="brand" style={{ textAlign: 'center' }}>
          TRUCK <span>MANIA</span>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginTop: 0 }}>
          {isRegister ? 'Create your freight & fleet account' : 'Sign in to dispatch & marketplace'}
        </p>

        {error && <div className="badge badge-danger" style={{ marginBottom: 10 }}>{error}</div>}

        {isRegister && (
          <>
            <input
              placeholder="Full Name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
            <select
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value,
                  company_type: e.target.value === 'fleet_company' ? 'fleet' : 'shipper',
                })
              }
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replace('_', ' ')}
                </option>
              ))}
            </select>
            <input
              placeholder="Company Name (optional)"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </>
        )}

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        <button className="btn" style={{ width: '100%', marginTop: 4 }} type="submit">
          {isRegister ? 'Register' : 'Login'}
        </button>

        <button
          type="button"
          className="btn-ghost"
          style={{ width: '100%', marginTop: 10 }}
          onClick={() => setIsRegister((v) => !v)}
        >
          {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
        </button>
      </form>
    </div>
  );
}
