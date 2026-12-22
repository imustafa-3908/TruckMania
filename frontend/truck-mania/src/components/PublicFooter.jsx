import Brand from './Brand.jsx';

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="wrap footer-inner">
        <Brand light />
        <div className="footer-note">Road freight, in motion.</div>
        <div className="footer-links">
          <a href="#/home">Home</a>
          <a href="#/about">About Us</a>
          <a href="#/contact">Contact us</a>
        </div>
        <span className="mono footer-copy">© 2026 TRUCKMANIA</span>
      </div>
    </footer>
  );
}
