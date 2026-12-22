// Booking logic with no DOM or React: dates, validation, deep links and the live availability API.
import { SITE, PROPERTY_SLUGS } from './data.js';

const TZ = 'Australia/Sydney';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
export const MAX_GUESTS = 8;
// Same-origin path; the dev server proxies it, production needs a rewrite (see README). Override with VITE_API_BASE.
const API_BASE = import.meta.env?.VITE_API_BASE ?? '';

/** Today's date in Sydney as YYYY-MM-DD, whatever the visitor's own timezone. */
export function todayInSydney(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
}

export function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const nightsBetween = (checkIn, checkOut) => Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY_MS);

const isRealDate = (v) => ISO_DATE.test(v) && !Number.isNaN(Date.parse(v)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);

export function defaultSearch(today = todayInSydney()) {
  return { property: 'any', checkIn: today, checkOut: addDays(today, 1), guests: '1' };
}

/** Reads a search from URL params (same names azzurrohotels.com uses), falling back to defaults. */
export function searchFromParams(params, today = todayInSydney()) {
  const d = defaultSearch(today);
  const property = params.get('property');
  return {
    property: PROPERTY_SLUGS.includes(property) ? property : d.property,
    checkIn: params.get('checkIn') ?? d.checkIn,
    checkOut: params.get('checkOut') ?? d.checkOut,
    guests: params.get('guests') ?? d.guests,
  };
}

/** Returns { field: message } for every invalid field; empty object means valid. */
export function validateSearch({ property, checkIn, checkOut, guests }, today = todayInSydney()) {
  const errors = {};
  if (property !== 'any' && !PROPERTY_SLUGS.includes(property)) errors.property = 'Choose a location.';
  if (!isRealDate(checkIn)) errors.checkIn = 'Choose a check-in date.';
  else if (checkIn < today) errors.checkIn = 'Check-in can’t be in the past.';
  if (!isRealDate(checkOut)) errors.checkOut = 'Choose a check-out date.';
  else if (!errors.checkIn && checkOut <= checkIn) errors.checkOut = 'Check-out must be after check-in.';
  const g = Number(guests);
  if (!Number.isInteger(g) || g < 1 || g > MAX_GUESTS) errors.guests = `Choose 1 to ${MAX_GUESTS} guests.`;
  return errors;
}

/** Campaign params to carry into the booking site: the visitor's own utm_* if present, otherwise ours. */
export function attribution(params) {
  const own = [...params].filter(([k]) => k.startsWith('utm_'));
  return own.length ? own : [['utm_source', 'landing'], ['utm_medium', 'referral'], ['utm_campaign', 'book-direct']];
}

/** Deep link into the property's live booking page with dates and guests pre-filled. */
export function bookingUrl(slug, { checkIn, checkOut, guests }, utm = []) {
  const qs = new URLSearchParams([['checkIn', checkIn], ['checkOut', checkOut], ['guests', String(guests)], ...utm]);
  return `${SITE}/properties/${slug}?${qs}`;
}

const AUD_WHOLE = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });
const AUD_CENTS = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2 });
/** Cents → "$45", "$43.17" or "$106.50": never rounded away, never a single decimal. */
export const formatAUD = (cents) => {
  const c = Math.round(cents);
  return (c % 100 ? AUD_CENTS : AUD_WHOLE).format(c / 100);
};

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': '’', '&lt;': '<', '&gt;': '>' };
const toText = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e] ?? ' ').replace(/\s+/g, ' ').trim();

/** Bullet points from the booking engine's room description HTML, as plain text (rendered escaped). */
export function descriptionBullets(html = '', max = 3) {
  const items = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => toText(m[1])).filter(Boolean);
  return items.slice(0, max);
}

// Some room names come through in capitals ("SINGLE BEDROOM WITH HARBOUR VIEW").
const tidyName = (name) => (name === name.toUpperCase() ? name.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : name).trim();

/** Mirrors azzurrohotels.com: only bookable rooms that have a rate, cheapest first. */
export function normalizeAvailability(data) {
  const rates = data?.rates ?? {};
  return (data?.rooms ?? [])
    .filter((r) => r.roomsAvailable > 0 && rates[r.roomTypeID])
    .map((r) => {
      const rate = rates[r.roomTypeID];
      return {
        id: r.roomTypeID,
        name: tidyName(r.name),
        isPrivate: Boolean(r.isPrivate),
        maxGuests: r.maxGuests,
        left: r.roomsAvailable,
        image: r.images?.[0] ?? null,
        bullets: descriptionBullets(r.descriptionHtml),
        perNight: rate.avgPerNight,
        total: rate.totalAud,
        wasPerNight: rate.originalAvgPerNight > rate.avgPerNight ? rate.originalAvgPerNight : null,
        plan: rate.ratePlanName || null,
      };
    })
    .sort((a, b) => a.perNight - b.perNight);
}

/** Live rooms and rates for one property. Throws on network or HTTP errors. */
export async function fetchAvailability(slug, { checkIn, checkOut, guests }, { signal, fetchImpl = fetch } = {}) {
  const qs = new URLSearchParams({ slug, checkIn, checkOut, guests: String(guests) });
  const res = await fetchImpl(`${API_BASE}/api/campaign/availability?${qs}`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Availability request failed (${res.status})`);
  return normalizeAvailability(await res.json());
}

const DAY = new Intl.DateTimeFormat('en-AU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
/** "Tue 12 Jan – Thu 14 Jan" */
export const formatStay = (checkIn, checkOut) => `${DAY.format(new Date(`${checkIn}T00:00:00Z`))} – ${DAY.format(new Date(`${checkOut}T00:00:00Z`))}`;
