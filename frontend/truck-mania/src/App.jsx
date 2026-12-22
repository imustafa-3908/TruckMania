import { useEffect, useState } from 'react';
import { api } from './lib/api.js';
import PublicSite from './pages/PublicSite.jsx';
import Workspace from './pages/Workspace.jsx';
import InfoPage from './pages/InfoPage.jsx';
import AuthModal from './components/modals/AuthModal.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [active, setActive] = useState('overview');

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Scroll to a home section, or to the top of a new page
  useEffect(() => {
    const section = /^#[a-z]+$/.test(hash) && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, user]);

  const openAuth = (mode = 'login') => {
    if (user) {
      window.location.hash = '';
      return;
    }
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const login = (nextUser) => {
    setUser(nextUser);
    window.location.hash = '';
    setAuthOpen(false);
    setActive('overview');
  };

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('tm_token');
    setUser(null);
    setActive('overview');
  };

  if (user === undefined) {
    return (
      <div className="loading-screen">
        <div className="brand-mark">
          <span className="brand-chevron" />
          TruckMania
        </div>
        <div className="loading-line" />
      </div>
    );
  }

  const page = hash === '#/about' ? 'about' : hash === '#/contact' ? 'contact' : null;

  // Signed-in users see the dashboard unless they open a public page
  if (user && (hash === '' || hash === '#')) {
    return (
      <Workspace
        user={user}
        active={active}
        setActive={setActive}
        onLogout={logout}
        onUserChange={setUser}
      />
    );
  }

  return (
    <>
      {page ? (
        <InfoPage page={page} onAuth={openAuth} signedIn={!!user} />
      ) : (
        <PublicSite onAuth={openAuth} signedIn={!!user} />
      )}
      <AuthModal
        mode={authMode}
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={login}
      />
    </>
  );
}
