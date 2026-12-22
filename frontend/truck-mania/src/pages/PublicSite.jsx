import {
  ArrowUpRight,
  Globe2,
  Route,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import PublicFooter from '../components/PublicFooter.jsx';
import { INDUSTRIES } from '../lib/constants.js';

export default function PublicSite({ onAuth, signedIn }) {
  return (
    <div className="public-shell">
      <PublicNav onAuth={onAuth} signedIn={signedIn} />

      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" />
              THE ROAD AHEAD, CLEARER
            </div>
            <h1>
              Freight that
              <br />
              <em>keeps moving.</em>
            </h1>
            <p className="hero-lede">
              A smarter way for shippers, fleets, and drivers to move the world
              forward. One connected view from first mile to final delivery.
            </p>
            <div className="hero-actions">
              <button
                className="button button-lime button-large"
                onClick={() => onAuth('signup')}
              >
                Make a booking <ArrowUpRight size={17} />
              </button>
              <button
                className="button button-ghost button-large"
                onClick={() => onAuth('login')}
              >
                Enter workspace <span className="button-kbd">↵</span>
              </button>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars">
                <span>AK</span>
                <span>FN</span>
                <span>BH</span>
                <span>+</span>
              </div>
              <div>
                <strong>2,400+</strong>
                <small>active operators on the network</small>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image">
              <img src="/hero-truck.svg" alt="Freight truck on a highway" />
              <div className="image-overlay" />
            </div>
            <div className="hero-route-card">
              <div className="route-card-top">
                <span className="live-pill">
                  <span className="live-dot" />
                  LIVE LANE
                </span>
                <span className="mono">TM-1001</span>
              </div>
              <div className="route-line">
                <div className="route-stop">
                  <span className="route-pin lime" />
                  <strong>KHI</strong>
                  <small>Karachi, Sindh</small>
                </div>
                <div className="route-track">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="route-stop align-right">
                  <span className="route-pin coral" />
                  <strong>LHE</strong>
                  <small>Lahore, Punjab</small>
                </div>
              </div>
              <div className="route-footer">
                <span>
                  ETA <strong>24 Dec · 2:30 pm</strong>
                </span>
                <span className="truck-moving">
                  <Truck size={14} /> 840 of 1,230 km
                </span>
              </div>
            </div>
            <div className="hero-stamp">
              <span>BUILT FOR</span>
              <strong>
                THE
                <br />
                LONG
                <br />
                HAUL
              </strong>
            </div>
          </div>
        </section>

        <section className="ticker">
          <div className="ticker-track">
            <span>LIVE TRACKING</span>
            <i />
            <span>BEST RATES</span>
            <i />
            <span>RELIABLE FLEET</span>
            <i />
            <span>INSIGHTS &amp; ANALYTICS</span>
            <i />
            <span>LIVE TRACKING</span>
            <i />
            <span>BEST RATES</span>
          </div>
        </section>

        <section id="platform" className="section wrap platform-section">
          <div className="section-intro">
            <div className="eyebrow">ONE VIEW. EVERY MILE.</div>
            <h2>
              The control tower
              <br />
              <em>for road freight.</em>
            </h2>
          </div>
          <div className="platform-grid">
            <div className="platform-card feature-card dark-card">
              <div className="card-topline">
                <span className="number">01</span>
                <span className="mini-label">SHIPPER VIEW</span>
              </div>
              <h3>
                Make your
                <br />
                <em>move.</em>
              </h3>
              <p>
                Post a load in minutes, compare carrier options, and keep your
                customer in the loop without another spreadsheet.
              </p>
              <button className="arrow-link" onClick={() => onAuth('signup')}>
                For shippers <ArrowUpRight size={16} />
              </button>
              <img src="/warehouse.svg" alt="Trucks at a warehouse" />
            </div>
            <div className="platform-card light-card fleet-card">
              <div className="card-topline">
                <span className="number">02</span>
                <span className="mini-label">FLEET VIEW</span>
              </div>
              <h3>
                Keep your
                <br />
                <em>wheels turning.</em>
              </h3>
              <p>
                Match the right driver to the right load. Stay ahead of
                maintenance. Grow a fleet people trust.
              </p>
              <button className="arrow-link" onClick={() => onAuth('signup')}>
                For fleets <ArrowUpRight size={16} />
              </button>
              <div className="fleet-stat">
                <strong>96%</strong>
                <span>
                  on-time
                  <br />
                  delivery
                </span>
              </div>
            </div>
            <div className="platform-card lime-card network-card">
              <Globe2 size={26} />
              <h3>2.4k</h3>
              <p>
                operators
                <br />
                already moving
              </p>
              <div className="network-lines">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </section>

        <section id="shippers" className="section split-section wrap">
          <div className="split-image">
            <img src="/warehouse.svg" alt="Freight loading at a warehouse" />
            <span className="vertical-label">FOR SHIPPERS</span>
          </div>
          <div className="split-copy">
            <div className="eyebrow">FOR SHIPPERS</div>
            <h2>
              Less waiting.
              <br />
              <em>More moving.</em>
            </h2>
            <p>
              Your freight should not disappear after you click “book”.
              TruckMania keeps the whole journey visible, from first quote to
              final proof of delivery.
            </p>
            <div className="feature-list">
              <div>
                <span className="feature-icon">
                  <Route size={16} />
                </span>
                <span>
                  <strong>Live lane tracking</strong>
                  <small>Know where every shipment stands.</small>
                </span>
              </div>
              <div>
                <span className="feature-icon">
                  <Zap size={16} />
                </span>
                <span>
                  <strong>Best-fit carriers</strong>
                  <small>Make the right match, faster.</small>
                </span>
              </div>
              <div>
                <span className="feature-icon">
                  <ShieldCheck size={16} />
                </span>
                <span>
                  <strong>Reliable delivery</strong>
                  <small>Build trust into every handoff.</small>
                </span>
              </div>
            </div>
            <button
              className="button button-dark"
              onClick={() => onAuth('signup')}
            >
              Start a shipment <ArrowUpRight size={15} />
            </button>
          </div>
        </section>

        <section id="fleets" className="section fleet-banner">
          <div className="wrap fleet-banner-inner">
            <div>
              <div className="eyebrow">FOR FLEETS &amp; DRIVERS</div>
              <h2>
                There is a better
                <br />
                <em>way to run the road.</em>
              </h2>
            </div>
            <div className="fleet-banner-side">
              <p>
                Turn empty miles into good business. TruckMania gives every
                truck, driver, and dispatcher the context to do their best work.
              </p>
              <button
                className="button button-lime"
                onClick={() => onAuth('signup')}
              >
                Join the network <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <section id="network" className="section wrap industries-section">
          <div className="section-heading-row">
            <div>
              <div className="eyebrow">THE NETWORK</div>
              <h2>
                Built for the
                <br />
                <em>real economy.</em>
              </h2>
            </div>
            <p>
              From the food on your table to the tires on the road, keep the
              goods that matter moving.
            </p>
          </div>
          <div className="industry-grid">
            {INDUSTRIES.map((industry, index) => (
              <div className="industry-tile" key={industry} onClick={() => onAuth('signup')}>
                <span className="industry-index">0{index + 1}</span>
                <strong>{industry}</strong>
                <ArrowUpRight size={16} />
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
