import { PROPERTIES, CONTACT, SOCIAL, LINKS, SITE } from '../lib/data.js';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <p className="brand brand--light">
            Azzurro<span>.</span>
          </p>
          <p className="footer__tag">Three homes, one Italian idea: life is better shared.</p>
        </div>
        <div>
          <h2>Stay</h2>
          <ul>
            {PROPERTIES.map((p) => (
              <li key={p.slug}>
                <a href={p.maps} target="_blank" rel="noopener">
                  <strong>{p.name}</strong>
                  <br />
                  {p.address}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Contact</h2>
          <ul>
            <li>
              <a href={CONTACT.tel}>{CONTACT.phone}</a>
            </li>
            <li>
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener">
                WhatsApp, 24/7
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
          </ul>
          <h2>Follow</h2>
          <ul className="footer__social">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Bookings</h2>
          <ul>
            <li>
              <a href={LINKS.manage}>Manage a booking</a>
            </li>
            <li>
              <a href={LINKS.terms}>Terms &amp; conditions</a>
            </li>
            <li>
              <a href={LINKS.privacy}>Privacy &amp; cookies</a>
            </li>
            <li>
              <a href={SITE}>azzurrohotels.com</a>
            </li>
          </ul>
        </div>
      </div>
      <p className="wrap footer__legal">© Azzurro Hotels. Prices in AUD, including taxes, and change with dates and availability.</p>
    </footer>
  );
}
