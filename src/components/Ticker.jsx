import { TICKER } from '../lib/data.js';

const Row = ({ hidden }) => (
  <ul className="ticker__row" aria-hidden={hidden || undefined}>
    {TICKER.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

/** Endless strip of what's included. The second copy makes the loop seamless; motion.js moves it with the scroll. */
export function Ticker() {
  return (
    <div className="ticker" role="region" aria-label="Included with every stay">
      <div className="ticker__track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
