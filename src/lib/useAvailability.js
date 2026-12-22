import { useEffect, useState } from 'react';
import { PROPERTY_SLUGS } from './data.js';
import { fetchAvailability } from './booking.js';

const TIMEOUT_MS = 15_000;

/**
 * Live availability for a search ({ property: slug | 'any', checkIn, checkOut, guests }).
 * Returns { status: idle | loading | ready | error, groups: [{ slug, rooms, error }], retry }.
 * A property that fails is reported on its own group; status is 'error' only when all fail.
 */
export function useAvailability(query) {
  const [state, setState] = useState({ status: 'idle', groups: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!query) return undefined;
    let current = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const slugs = query.property === 'any' ? PROPERTY_SLUGS : [query.property];
    setState({ status: 'loading', groups: [] });

    Promise.allSettled(slugs.map((slug) => fetchAvailability(slug, query, { signal: ctrl.signal }))).then((results) => {
      if (!current) return; // a newer search replaced this one
      const groups = results.map((r, i) => ({ slug: slugs[i], rooms: r.status === 'fulfilled' ? r.value : [], error: r.status === 'rejected' }));
      setState({ status: groups.every((g) => g.error) ? 'error' : 'ready', groups });
    });

    return () => {
      current = false;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
