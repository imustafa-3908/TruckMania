// src/components/Sidebar.jsx
import { LayoutDashboard, Package, Truck, Navigation, Receipt } from 'lucide-react';

const items = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Freight Marketplace', icon: Package },
  { id: 'fleet', label: 'Fleet & Compliance', icon: Truck },
  { id: 'dispatch', label: 'Dispatch & GPS', icon: Navigation },
  { id: 'finance', label: 'Finance & Audit', icon: Receipt },
];

export default function Sidebar({ tab, setTab }) {
  return (
    <aside className="sidebar">
      <div className="brand">TRUCK <span>MANIA</span></div>
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={`nav-btn ${tab === id ? 'active' : ''}`}
          onClick={() => setTab(id)}
        >
          <Icon size={17} /> {label}
        </button>
      ))}
    </aside>
  );
}
