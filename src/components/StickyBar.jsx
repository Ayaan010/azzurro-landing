import { useEffect, useState } from 'react';
import { RATING } from '../lib/data.js';
import { Icon } from './Icon.jsx';

/** Phones and tablets: keeps the booking action one tap away once the hero form has scrolled off. */
export function StickyBar({ formRef }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return undefined;
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(form);
    return () => io.disconnect();
  }, [formRef]);

  return (
    <div className={`sticky-bar${shown ? ' is-shown' : ''}`} inert={!shown}>
      <p>
        <strong>
          ★ {RATING.score} on {RATING.source}
        </strong>
        <span>Live prices, taxes included</span>
      </p>
      <a className="btn btn--cta btn--sm" href="#book">
        Check availability <Icon name="arrow" size={18} />
      </a>
    </div>
  );
}
