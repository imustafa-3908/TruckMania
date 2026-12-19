import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import FleetCompliance from './pages/FleetCompliance';
import DispatchCenter from './pages/DispatchCenter';
import FinanceSettlement from './pages/FinanceSettlement';

function Shell() {
  const { user } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  if (!user) return <Login />;

  return (
    <div className="layout">
      <Sidebar tab={tab} setTab={setTab} />
      <div className="main-wrap">
        <Topbar theme={theme} toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
        <main className="content">
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'marketplace' && <Marketplace />}
          {tab === 'fleet' && <FleetCompliance />}
          {tab === 'dispatch' && <DispatchCenter />}
          {tab === 'finance' && <FinanceSettlement />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
