import { useEffect, useMemo, useRef, useState } from 'react';
import { PROPERTIES } from '../lib/data.js';
import { defaultSearch, formatAUD, formatStay, validateSearch } from '../lib/booking.js';
import { useAvailability } from '../lib/useAvailability.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

/** The three properties, each with a live "from" price for the visitor's dates (or tonight). */
export function Locations({ search, today, onPick }) {
  const scope = useRef(null);
  const [near, setNear] = useState(false);

  // Only ask for prices once the section is about to be seen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    io.observe(scope.current);
    return () => io.disconnect();
  }, []);

  const dateErrors = today ? validateSearch({ ...search, property: 'any', guests: '1' }, today) : { checkIn: 'not ready' };
  const datesValid = !dateErrors.checkIn && !dateErrors.checkOut;
  const { checkIn, checkOut } = datesValid ? search : defaultSearch(today || undefined);
  const priceQuery = useMemo(() => (near && today ? { property: 'any', checkIn, checkOut, guests: '1' } : null), [near, today, checkIn, checkOut]);
  const { status, groups } = useAvailability(priceQuery);
  const isTonight = checkIn === today && checkOut === defaultSearch(today).checkOut;


  return (
    <section className="locations" id="locations" ref={scope} aria-labelledby="locations-title">
      <div className="wrap">
        <header className="section-head">
          <p className="eyebrow" data-reveal>
            Three neighbourhoods
          </p>
          <h2 id="locations-title" data-reveal>
            Pick the Sydney you want to wake up in.
          </h2>
        </header>
        {PROPERTIES.map((p, i) => {
          const group = groups.find((g) => g.slug === p.slug);
          const from = group?.rooms[0]?.perNight;
          return (
            <article className="loc" key={p.slug} aria-labelledby={`loc-${p.slug}`}>
              <div className="loc__media">
                <Img name={p.image} alt={`Pod room at Azzurro ${p.name}`} sizes="(min-width: 1000px) 56vw, 100vw" />
              </div>
              <div className="loc__copy">
                <p className="loc__index" data-reveal>
                  {String(i + 1).padStart(2, '0')} · {p.area}
                </p>
                <h3 id={`loc-${p.slug}`} data-reveal>
                  {p.name}
                </h3>
                <p className="loc__address" data-reveal>
                  <Icon name="pin" size={18} /> {p.address}
                </p>
                <ul className="loc__highlights" data-reveal>
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <p className="loc__price" aria-live="polite">
                  {from ? (
                    <>
                      From <strong>{formatAUD(from)}</strong> a night {isTonight ? 'tonight' : `· ${formatStay(checkIn, checkOut)}`}
                    </>
                  ) : status === 'loading' ? (
                    'Checking live prices…'
                  ) : group && !group.error ? (
                    'No beds left for these dates'
                  ) : null}
                </p>
                <div className="loc__actions" data-reveal>
                  <button type="button" className="btn btn--cta" onClick={() => onPick(p.slug)}>
                    See rooms &amp; prices <Icon name="arrow" />
                  </button>
                  <a className="link" href={p.maps} target="_blank" rel="noopener">
                    Directions <Icon name="external" size={16} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
