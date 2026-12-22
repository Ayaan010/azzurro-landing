import { useEffect, useRef, useState } from 'react';
import { ANSWERS } from '../lib/data.js';
import { Img } from './Img.jsx';

export function Answers() {
  const scope = useRef(null);
  const [active, setActive] = useState(0);

  // Desktop: the sticky photo follows whichever answer crosses the middle of the screen.
  // It is navigation feedback, not decoration, so it also runs with reduced motion (CSS drops the fade).
  useEffect(() => {
    const items = [...scope.current.querySelectorAll('.answers__list > li')];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  const total = String(ANSWERS.length).padStart(2, '0');

  return (
    <section className="answers" id="answers" ref={scope} aria-labelledby="answers-title">
      <div className="wrap answers__grid">
        <div className="answers__visual" aria-hidden="true">
          {ANSWERS.map((a, i) => (
            <Img key={a.image} name={a.image} alt="" sizes="40vw" className={i === active ? 'is-active' : undefined} />
          ))}
          <p className="answers__count">
            {String(active + 1).padStart(2, '0')} / {total}
          </p>
        </div>
        <div>
          <header className="section-head">
            <p className="eyebrow" data-reveal>
              Straight answers
            </p>
            <h2 id="answers-title" data-reveal>
              What people ask before they book a hostel.
            </h2>
          </header>
          <ol className="answers__list">
            {ANSWERS.map((a, i) => (
              <li key={a.q} className={i === active ? 'is-active' : undefined}>
                <Img name={a.image} alt={a.alt} sizes="100vw" className="answers__inline" />
                <h3 data-reveal>{a.q}</h3>
                <p data-reveal>{a.a}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
