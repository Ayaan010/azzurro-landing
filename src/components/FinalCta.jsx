import { useState } from 'react';
import { CONTACT, PROPERTIES, RATING } from '../lib/data.js';
import { formatAUD } from '../lib/booking.js';
import { ROOMS } from '../lib/rooms.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

const pad = (n) => String(n).padStart(2, '0');
const fromPrice = (slug) => Math.min(...(ROOMS[slug] ?? []).map((r) => r.perNight));

// Closing call to action: pick a location and its rooms and prices open straight away.
// Pointing at (or tabbing to) a location shows its photo on the right.
export function FinalCta({ onPick }) {
  const [active, setActive] = useState(0);
  const shown = PROPERTIES[active];

  return (
    <section className="final" aria-labelledby="final-title">
      <div className="wrap final__grid">
        <div className="final__copy">
          <p className="eyebrow">Book direct with Azzurro</p>
          <h2 id="final-title" className="final__title">
            Ready to book your <em>Sydney stay?</em>
          </h2>
          <p className="final__lede">Pick a location to see its rooms and prices for your dates. Taxes are always included.</p>

          <ul className="final__places">
            {PROPERTIES.map((p, i) => (
              <li key={p.slug}>
                <button
                  type="button"
                  className={i === active ? 'is-active' : undefined}
                  onClick={() => onPick(p.slug)}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="final__num">{pad(i + 1)}</span>
                  <span className="final__thumb" aria-hidden="true">
                    <Img name={p.image} alt="" sizes="72px" />
                  </span>
                  <span className="final__name">
                    <span className="final__place">{p.name}</span>
                    <span className="final__area">{p.area !== p.name ? p.area : p.address.split(',')[0]}</span>
                  </span>
                  <span className="final__from">
                    from <strong>{formatAUD(fromPrice(p.slug))}</strong>
                    <span> a night</span>
                  </span>
                  <Icon name="arrow" size={26} />
                </button>
              </li>
            ))}
          </ul>

          <ul className="final__trust">
            <li>
              <Icon name="star" size={18} /> {RATING.score} on {RATING.source}
            </li>
            <li>Prices include taxes</li>
            <li>Help on WhatsApp 24/7</li>
          </ul>
          <div className="final__actions">
            <a className="btn btn--cta" href="#book">
              Choose dates first <Icon name="arrow" />
            </a>
            <a className="btn btn--outline-light" href={CONTACT.whatsapp} target="_blank" rel="noopener">
              <Icon name="chat" /> Ask us on WhatsApp
            </a>
          </div>
        </div>

        <figure className="final__media" aria-hidden="true">
          {PROPERTIES.map((p, i) => (
            <div key={p.slug} className={`final__photo${i === active ? ' is-active' : ''}`}>
              <Img name={p.image} alt="" sizes="(min-width: 1000px) 42vw, 100vw" />
            </div>
          ))}
          <figcaption className="final__caption">
            <span key={shown.slug}>
              {pad(active + 1)} · {shown.address}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
