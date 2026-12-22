import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  todayInSydney, addDays, nightsBetween, validateSearch, searchFromParams, bookingUrl,
  attribution, normalizeAvailability, descriptionBullets, formatAUD, fetchAvailability,
} from './booking.js';

test('dates use Sydney time and calendar maths', () => {
  // 14:00 UTC on 22 Dec is already 23 Dec in Sydney (UTC+11 in summer).
  assert.equal(todayInSydney(new Date('2026-12-22T14:00:00Z')), '2026-12-23');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(nightsBetween('2027-01-12', '2027-01-14'), 2);
});

test('validateSearch catches every bad field', () => {
  const today = '2027-01-10';
  assert.deepEqual(validateSearch({ property: 'any', checkIn: '2027-01-10', checkOut: '2027-01-11', guests: '2' }, today), {});
  const e = validateSearch({ property: 'nope', checkIn: '2027-01-09', checkOut: '2027-01-08', guests: '0' }, today);
  assert.deepEqual(Object.keys(e).sort(), ['checkIn', 'guests', 'property']);
  assert.ok(validateSearch({ property: 'any', checkIn: '2027-01-12', checkOut: '2027-01-12', guests: '1' }, today).checkOut);
  assert.ok(validateSearch({ property: 'any', checkIn: '2027-02-30', checkOut: '2027-03-02', guests: '1' }, today).checkIn);
  assert.ok(validateSearch({ property: 'any', checkIn: '2027-01-12', checkOut: '2027-01-13', guests: '1.5' }, today).guests);
});

test('URL params round-trip into a search, unknown property falls back to any', () => {
  const s = searchFromParams(new URLSearchParams('property=evil&checkIn=2027-01-12&checkOut=2027-01-14&guests=3'), '2027-01-10');
  assert.deepEqual(s, { property: 'any', checkIn: '2027-01-12', checkOut: '2027-01-14', guests: '3' });
  assert.deepEqual(searchFromParams(new URLSearchParams(''), '2027-01-10').checkOut, '2027-01-11');
});

test('booking deep link keeps dates and the visitor’s own campaign params', () => {
  const utm = attribution(new URLSearchParams('utm_source=google&utm_campaign=x&gclid=1'));
  assert.deepEqual(utm, [['utm_source', 'google'], ['utm_campaign', 'x']]);
  assert.equal(
    bookingUrl('potts-point', { checkIn: '2027-01-12', checkOut: '2027-01-14', guests: 2 }, utm),
    'https://www.azzurrohotels.com/properties/potts-point?checkIn=2027-01-12&checkOut=2027-01-14&guests=2&utm_source=google&utm_campaign=x',
  );
  assert.equal(attribution(new URLSearchParams(''))[0][1], 'landing');
});

const sample = {
  rooms: [
    { roomTypeID: 'a', name: 'SINGLE BEDROOM WITH HARBOUR VIEW', isPrivate: true, maxGuests: 1, roomsAvailable: 1, images: ['x.jpg'],
      descriptionHtml: '<span>Intro<ul><li>Shared Bathroom&nbsp;</li><li><span>Two charging points</span></li></ul></span>' },
    { roomTypeID: 'b', name: 'Mixed Pod 8', isPrivate: false, maxGuests: 1, roomsAvailable: 5, images: [] },
    { roomTypeID: 'c', name: 'Sold out pod', isPrivate: false, maxGuests: 1, roomsAvailable: 0, images: [] },
    { roomTypeID: 'd', name: 'No rate', isPrivate: false, maxGuests: 1, roomsAvailable: 3, images: [] },
  ],
  rates: {
    a: { avgPerNight: 10057, totalAud: 20114, originalAvgPerNight: 11300, ratePlanName: 'Best Rate online 25%' },
    b: { avgPerNight: 4500, totalAud: 9000, originalAvgPerNight: 4500, ratePlanName: '' },
    c: { avgPerNight: 100, totalAud: 200, originalAvgPerNight: 100 },
  },
};

test('normalizeAvailability keeps bookable rated rooms, cheapest first', () => {
  const rooms = normalizeAvailability(sample);
  assert.deepEqual(rooms.map((r) => r.id), ['b', 'a']);
  assert.equal(rooms[1].name, 'Single bedroom with harbour view');
  assert.deepEqual(rooms[1].bullets, ['Shared Bathroom', 'Two charging points']);
  assert.equal(rooms[1].wasPerNight, 11300);
  assert.equal(rooms[0].wasPerNight, null);
  assert.equal(rooms[0].image, null);
  assert.deepEqual(normalizeAvailability(null), []);
});

test('description text is stripped of markup', () => {
  assert.deepEqual(descriptionBullets('<li><img src=x onerror=alert(1)>Safe &amp; sound</li>'), ['Safe & sound']);
});

test('prices format as AUD without fake rounding', () => {
  assert.equal(formatAUD(4500), '$45');
  assert.equal(formatAUD(4317), '$43.17');
  assert.equal(formatAUD(10650), '$106.50');
});

test('fetchAvailability builds the request and surfaces HTTP errors', async () => {
  let called;
  const ok = async (url) => { called = url; return { ok: true, json: async () => sample }; };
  const rooms = await fetchAvailability('central-sydney', { checkIn: '2027-01-12', checkOut: '2027-01-13', guests: 1 }, { fetchImpl: ok });
  assert.equal(called, '/api/campaign/availability?slug=central-sydney&checkIn=2027-01-12&checkOut=2027-01-13&guests=1');
  assert.equal(rooms.length, 2);
  const bad = async () => ({ ok: false, status: 502 });
  await assert.rejects(fetchAvailability('x', { checkIn: '', checkOut: '', guests: 1 }, { fetchImpl: bad }), /502/);
});
