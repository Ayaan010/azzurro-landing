import { useEffect, useRef, useState } from 'react';
import { CONTACT, INCLUDED, GOOD_TO_KNOW } from '../lib/data.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

const pad = (n) => String(n).padStart(2, '0');
const COUNT = INCLUDED.length;
const TONES = ['azure', 'paper', 'deep']; // cards without a photo take turns through these

// The inclusions as a rail of large cards: swiped on touch screens, and on large screens lib/motion.js pins the
// section and drives the rail sideways with the page scroll. Either way the rail really scrolls, so the counter,
// progress line and card entrances below work the same.
export function Included() {
  const rail = useRef(null);
  const bar = useRef(null);
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false); // cards only wait hidden once JavaScript is here to show them

  useEffect(() => {
    setReady(true);
    const cards = rail.current.querySelectorAll('.perk');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }),
      { threshold: 0.35 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const onScroll = (e) => {
    const el = e.currentTarget;
    const p = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
    bar.current.style.transform = `scaleX(${p})`;
    setAt(Math.round(p * (COUNT - 1)));
  };
  const step = (dir) => {
    const card = rail.current.querySelector('.perk');
    rail.current.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: 'smooth' });
  };

  let tone = 0;
  return (
    <section className={`included${ready ? ' included--ready' : ''}`} id="included" aria-labelledby="included-title">
      <div className="included__pin">
        <p className="included__word" aria-hidden="true">
          included
        </p>
        <div className="wrap included__head">
          <div>
            <p className="eyebrow">What you’re paying for</p>
            <h2 id="included-title" className="included__title">
              All of this comes with <em>every</em> booking.
            </h2>
          </div>
          <p className="included__lede">One nightly rate covers your bed and everything below. Taxes are already in the price.</p>
        </div>

        <div className="included__rail" ref={rail} onScroll={onScroll} tabIndex={0} role="region" aria-label="Included in every booking">
          <ol className="included__track">
            {INCLUDED.map((item, i) => (
              <li key={item.title} className={`perk perk--${item.image ? 'photo' : TONES[tone++ % TONES.length]}`}>
                <span className="perk__num">{pad(i + 1)}</span>
                {item.image ? (
                  <div className="perk__media">
                    <Img name={item.image} alt={item.alt} sizes="(min-width: 1000px) 400px, 82vw" />
                  </div>
                ) : (
                  <Icon name={item.icon} size={96} draw className="perk__icon" />
                )}
                <div className="perk__body">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  {item.whatsapp && (
                    <a className="btn btn--sm btn--cta perk__cta" href={CONTACT.whatsapp} target="_blank" rel="noopener">
                      <Icon name="chat" size={18} /> Message us
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap included__progress">
          <p className="included__count" aria-hidden="true">
            <span key={at}>{pad(at + 1)}</span> / {pad(COUNT)}
          </p>
          <span className="included__bar" aria-hidden="true">
            <i ref={bar} />
          </span>
          <div className="included__arrows">
            <button type="button" onClick={() => step(-1)} aria-label="Previous">
              <Icon name="left" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next">
              <Icon name="right" />
            </button>
          </div>
        </div>
      </div>

      <div className="wrap included__know">
        <h3 className="included__know-title">
          Good to know <br />
          before you pay
        </h3>
        <dl className="ledger">
          {GOOD_TO_KNOW.map((g) => (
            <div key={g.label} className="ledger__row">
              <dt>{g.label}</dt>
              <dd>{g.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
