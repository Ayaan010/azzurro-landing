import { PROPERTIES, RATING, REVIEWS } from '../lib/data.js';
import { Icon } from './Icon.jsx';

const Stars = () =>
  [0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={22} fill="currentColor" strokeWidth={0} />);

// Final numbers are in the HTML; lib/motion.js counts them up from zero when the section scrolls in.
export function Reviews() {
  const share = `${(Number(RATING.score) / Number(RATING.outOf)) * 100}%`;
  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="wrap">
        <h2 id="reviews-title" className="eyebrow">
          What guests say
        </h2>
        <div className="reviews__score">
          <p className="reviews__big" aria-hidden="true">
            <span data-count={RATING.score} data-decimals="1">
              {RATING.score}
            </span>
          </p>
          <div className="reviews__meta">
            <p className="reviews__stars" role="img" aria-label={`Rated ${RATING.score} out of ${RATING.outOf} on ${RATING.source}`}>
              <span className="reviews__stars-base">
                <Stars />
              </span>
              <span className="reviews__stars-fill" style={{ width: share }}>
                <Stars />
              </span>
            </p>
            <p className="reviews__label">
              Azzurro’s rating on <strong>{RATING.source}</strong>
            </p>
            <ul className="reviews__props">
              {PROPERTIES.map((p) => (
                <li key={p.slug}>
                  <span className="reviews__prop-score">{p.rating}</span>
                  <span>
                    {p.name} ·{' '}
                    <span data-count={p.reviews} data-decimals="0">
                      {p.reviews}
                    </span>
                    + reviews
                  </span>
                  <a className="link" href={p.maps} target="_blank" rel="noopener">
                    Read on Google <Icon name="external" size={15} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="reviews__quotes">
          {REVIEWS.map((r) => (
            <li key={r.name} className="reviews__quote">
              <blockquote>
                <p>“{r.quote}”</p>
              </blockquote>
              <p className="reviews__by">
                {r.name} · {r.property} · Google review
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
