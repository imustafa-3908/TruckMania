// src/components/Topbar.jsx
import { Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ theme, toggleTheme }) {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div>
        <strong>{user?.full_name}</strong>{' '}
        <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          ({user?.role?.replace('_', ' ')})
        </span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn-ghost" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button className="btn-ghost" onClick={logout}>
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
