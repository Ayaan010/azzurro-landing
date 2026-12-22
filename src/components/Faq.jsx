import { FAQ, CONTACT } from '../lib/data.js';
import { Icon } from './Icon.jsx';

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <header className="section-head">
          <p className="eyebrow" data-reveal>
            FAQ
          </p>
          <h2 id="faq-title" data-reveal>
            Still deciding?
          </h2>
          <p data-reveal>Ask the team before you book. They answer on WhatsApp around the clock.</p>
          <div className="faq__contact" data-reveal>
            <a className="btn btn--ghost" href={CONTACT.whatsapp} target="_blank" rel="noopener">
              <Icon name="chat" /> WhatsApp
            </a>
            <a className="link" href={CONTACT.tel}>
              <Icon name="phone" size={18} /> {CONTACT.phone}
            </a>
          </div>
        </header>
        <div className="faq__list">
          {FAQ.map((f) => (
            <details key={f.q} name="faq" data-reveal>
              <summary>
                {f.q}
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
