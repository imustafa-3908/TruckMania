import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Search,
  Settings,
  Truck,
  UsersRound,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import Brand from '../components/Brand.jsx';
import { ROLE_META } from '../lib/constants.js';
import { initials } from '../lib/format.js';
import { tabsFor } from '../config/roleAccess.js';
import AdminUsers from './AdminUsers.jsx';
import Overview from './Overview.jsx';
import Shipments from './Shipments.jsx';
import FleetGarage from './FleetGarage.jsx';
import People from './People.jsx';
import Maintenance from './Maintenance.jsx';
import NotificationsPanel from './NotificationsPanel.jsx';
import SettingsPanel from './SettingsPanel.jsx';

export default function Workspace({
  user,
  active,
  setActive,
  onLogout,
  onUserChange,
}) {
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api('/notifications')
      .then((d) => setUnread(d.notifications.filter((n) => !n.read).length))
      .catch(() => {});
  }, [active]);
  const meta = ROLE_META[user.role] || ROLE_META.shipper;
  const tabs = tabsFor(user);
  const [collapsed, setCollapsed] = useState(false);

  const nav = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'shipments', label: 'Shipments', icon: ClipboardList },
    { id: 'fleet', label: 'Fleet garage', icon: Truck },
    { id: 'people', label: 'People', icon: UsersRound },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Profile settings', icon: Settings },
  ].filter((item) => tabs.includes(item.id));

  const changeNav = (id) => {
    setActive(id);
    setMobileNav(false);
  };

  return (
    <div className="app-shell">
      <aside className={`side-rail ${mobileNav ? 'mobile-open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div className="rail-head">
          <a className="brand-link" href="#/home" title="Home page"><Brand light /></a>
          <button
            className="icon-button rail-close"
            title="Collapse sidebar"
            onClick={() => { setMobileNav(false); setCollapsed(true); }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="rail-label">{meta.eyebrow}</div>
        <nav className="rail-nav">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              className={active === id ? 'active' : ''}
              onClick={() => changeNav(id)}
              key={id}
            >
              <Icon size={17} />
              <span>{label}</span>
              {id === 'notifications' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </button>
          ))}
        </nav>

        <div className="rail-bottom">
          <a className="support-card" href="#/contact">
            <LifeBuoy size={16} />
            <span>
              <strong>Need a hand?</strong>
              <small>Talk to operations</small>
            </span>
            <ArrowUpRight size={14} />
          </a>
          <button className="rail-logout" onClick={onLogout}>
            <LogOut size={16} /> Sign out
          </button>
          <div className="rail-version mono">TRUCKMANIA / 01.26</div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="workspace-header">
          <button
            className={`icon-button mobile-menu ${collapsed ? 'show' : 'mobile-only'}`}
            title="Open sidebar"
            onClick={() => { setMobileNav(true); setCollapsed(false); }}
          >
            <Menu size={19} />
          </button>
          <div className="header-search">
            <Search size={17} />
            <input
              placeholder="Search shipments by ID, city or cargo…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (active !== 'shipments') setActive('shipments');
              }}
            />
          </div>
          <div className="header-actions">
            <button
              className="icon-button"
              onClick={() => changeNav('notifications')}
            >
              <Bell size={18} />
              {unread > 0 && <span className="notification-pip" />}
            </button>
            <div className="profile-menu" onClick={() => changeNav('settings')}>
              <div className="profile-avatar">
                {user.avatar || initials(user.fullName)}
              </div>
              <div className="profile-label">
                <strong>{user.fullName}</strong>
                <span>{ROLE_META[user.role]?.label}</span>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <main className="workspace-content">
          <div className="workspace-breadcrumb mono">
            TRUCKMANIA <span>/</span> {active.replace('-', ' ').toUpperCase()}
          </div>
          {active === 'overview' && (
            <Overview user={user} onNavigate={changeNav} />
          )}
          {active === 'shipments' && (
            <Shipments user={user} onNavigate={changeNav} query={query} />
          )}
          {active === 'fleet' && tabs.includes('fleet') && <FleetGarage user={user} />}
          {active === 'people' && tabs.includes('people') && (user.role === 'admin' ? <AdminUsers /> : <People user={user} />)}
          {active === 'maintenance' && tabs.includes('maintenance') && <Maintenance user={user} />}
          {active === 'notifications' && <NotificationsPanel user={user} />}
          {active === 'settings' && (
            <SettingsPanel user={user} onUserChange={onUserChange} />
          )}
        </main>
      </div>
    </div>
  );
}
