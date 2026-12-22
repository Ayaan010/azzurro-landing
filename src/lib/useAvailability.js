import { useMemo } from 'react';
import { PROPERTY_SLUGS } from './data.js';
import { roomsFor } from './booking.js';

/**
 * Rooms for a search ({ property: slug | 'any', checkIn, checkOut, guests }), from the hard-coded rates in rooms.js.
 * Returns { status: idle | ready, groups: [{ slug, rooms }] }.
 */
export function useAvailability(query) {
  return useMemo(() => {
    if (!query) return { status: 'idle', groups: [] };
    const slugs = query.property === 'any' ? PROPERTY_SLUGS : [query.property];
    return { status: 'ready', groups: slugs.map((slug) => ({ slug, rooms: roomsFor(slug, query) })) };
  }, [query]);
}
