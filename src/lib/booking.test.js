import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  todayInSydney, addDays, nightsBetween, validateSearch, searchFromParams, bookingUrl,
  attribution, formatAUD, roomsFor,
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

test('prices format as AUD without fake rounding', () => {
  assert.equal(formatAUD(4500), '$45');
  assert.equal(formatAUD(4317), '$43.17');
  assert.equal(formatAUD(10650), '$106.50');
});

test('roomsFor gives every property its rooms, cheapest first, with the stay total', () => {
  for (const slug of ['potts-point', 'central-sydney', 'darling-harbour']) {
    const rooms = roomsFor(slug, { checkIn: '2027-01-12', checkOut: '2027-01-15' });
    assert.ok(rooms.length > 0, slug);
    rooms.forEach((r, k) => {
      assert.equal(r.total, r.perNight * 3);
      if (k) assert.ok(rooms[k - 1].perNight <= r.perNight, `${slug} not sorted`);
    });
  }
  assert.deepEqual(roomsFor('nowhere', { checkIn: '2027-01-12', checkOut: '2027-01-13' }), []);
});
