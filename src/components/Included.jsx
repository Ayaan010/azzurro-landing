import { INCLUDED, GOOD_TO_KNOW } from '../lib/data.js';
import { Icon } from './Icon.jsx';

// Animated in lib/motion.js (included()): rules draw, icons draw themselves, text follows.
export function Included() {
  return (
    <section className="included" id="included" aria-labelledby="included-title">
      <p className="included__word" aria-hidden="true">
        included
      </p>
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow">What you’re paying for</p>
          <h2 id="included-title" className="included__title">
            All of this comes with <em>every</em> booking.
          </h2>
        </header>
        <ul className="included__list">
          {INCLUDED.map((item) => (
            <li key={item.title} className="included__item">
              <Icon name={item.icon} size={32} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
        <div className="included__know">
          <h3 className="included__know-title">
            Good to know <br />
            before you pay
          </h3>
          <dl>
            {GOOD_TO_KNOW.map((g) => (
              <div key={g.label} className="included__fact">
                <dt>{g.label}</dt>
                <dd>{g.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
