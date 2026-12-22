import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Brand from './Brand.jsx';

export default function PublicNav({ onAuth, signedIn }) {
  const [open, setOpen] = useState(false);
  const actions = signedIn ? (
    <button className="button button-lime" onClick={() => onAuth('login')}>Dashboard</button>
  ) : (
    <>
      <button className="text-button" onClick={() => { setOpen(false); onAuth('login'); }}>Sign in</button>
      <button className="button button-lime" onClick={() => { setOpen(false); onAuth('signup'); }}>Get started</button>
    </>
  );
  return (
    <header className="public-nav wrap">
      <a className="brand-link" href="#/home"><Brand /></a>
      <nav className={`public-links ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)}>
        <a href="#platform">Platform</a>
        <a href="#shippers">For shippers</a>
        <a href="#fleets">For fleets</a>
        <a href="#/about">About Us</a>
        <a href="#/contact">Contact</a>
        <div className="menu-auth">{actions}</div>
      </nav>
      <div className="nav-actions">
        <div className="desktop-auth">{actions}</div>
        <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
