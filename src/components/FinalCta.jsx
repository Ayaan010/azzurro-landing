import { CONTACT, PROPERTIES } from '../lib/data.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

const Pleats = () => Array.from({ length: 8 }, (_, i) => <i key={i} />);

// Closing call to action. Each location runs the live price search directly.
// With motion allowed, lib/motion.js draws the curtains open as the section scrolls in.
export function FinalCta({ onPick }) {
  return (
    <section className="final" aria-labelledby="final-title">
      <div className="final__stage" aria-hidden="true">
        <Img name="street" alt="" sizes="100vw" />
        <div className="final__scrim" />
        <div className="curtain__panel curtain__panel--left final__curtain">
          <Pleats />
        </div>
        <div className="curtain__panel curtain__panel--right final__curtain">
          <Pleats />
        </div>
      </div>
      <div className="wrap final__content">
        <p className="eyebrow">Book direct with Azzurro</p>
        <h2 id="final-title" className="final__title">
          Ready to book your <em>Sydney stay?</em>
        </h2>
        <p className="final__lede">Pick a location to see live prices for your dates. Taxes are always included.</p>
        <ul className="final__places">
          {PROPERTIES.map((p) => (
            <li key={p.slug}>
              <button type="button" onClick={() => onPick(p.slug)}>
                <span className="final__place">{p.name}</span>
                {p.area !== p.name && <span className="final__area">{p.area}</span>}
                <Icon name="arrow" size={28} />
              </button>
            </li>
          ))}
        </ul>
        <div className="final__actions">
          <a className="btn btn--light" href="#book">
            Choose dates first <Icon name="arrow" />
          </a>
          <a className="btn btn--outline-light" href={CONTACT.whatsapp} target="_blank" rel="noopener">
            <Icon name="chat" /> Ask us on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
