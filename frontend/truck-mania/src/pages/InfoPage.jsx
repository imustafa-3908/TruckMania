import { useState } from 'react';
import PublicNav from '../components/PublicNav.jsx';
import PublicFooter from '../components/PublicFooter.jsx';

const EMAIL = 'truckmania@gmail.com';

function About() {
  return (
    <>
      <div className="eyebrow">ABOUT US</div>
      <h1>Moving Pakistan’s freight, clearly.</h1>
      <p>TruckMania connects shippers, fleet owners, dispatchers and drivers in one place, so a load can be posted, accepted and followed to delivery.</p>
      <h3>For shippers</h3>
      <p>Post a load to the open marketplace or send it straight to a fleet, then follow its status.</p>
      <h3>For fleets and drivers</h3>
      <p>Choose loads, manage your team and trucks, and keep maintenance records with costs in PKR.</p>
    </>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: '', message: '' });
  const submit = (e) => {
    e.preventDefault();
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Message from ${form.name}`)}&body=${encodeURIComponent(form.message)}`;
  };
  return (
    <>
      <div className="eyebrow">CONTACT US</div>
      <h1>Need a hand?</h1>
      <p>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a><br />Phone: +92 300 1234567</p>
      <form className="settings-form" onSubmit={submit}>
        <label>Your name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Message<textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        <button className="button button-lime">Open in email app</button>
      </form>
    </>
  );
}

export default function InfoPage({ page, onAuth, signedIn }) {
  return (
    <div className="public-shell">
      <PublicNav onAuth={onAuth} signedIn={signedIn} />
      <main className="wrap info-page">{page === 'about' ? <About /> : <Contact />}</main>
      <PublicFooter />
    </div>
  );
}
