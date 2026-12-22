import { useEffect, useMemo, useRef, useState } from 'react';
import { PROPERTIES, CONTACT, propertyBySlug } from '../lib/data.js';
import { bookingUrl, formatAUD, formatStay, nightsBetween } from '../lib/booking.js';
import { loadMotion } from '../lib/loadMotion.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

const FILTERS = [
  { id: 'all', label: 'All rooms' },
  { id: 'shared', label: 'Shared pods' },
  { id: 'private', label: 'Private rooms' },
];
const matches = (filter) => (room) => filter === 'all' || (filter === 'private') === room.isPrivate;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function RoomRow({ room, slug, query, utm, nights, guests }) {
  const unit = room.isPrivate ? 'room' : 'bed';
  const bedsTotal = !room.isPrivate && guests > 1 && room.left >= guests;
  return (
    <li className="room">
      <div className="room__media">
        {room.image ? (
          <img src={room.image} alt="" loading="lazy" decoding="async" width="480" height="360" />
        ) : (
          <Img name={propertyBySlug(slug).image} alt="" sizes="(min-width: 760px) 260px, 112px" />
        )}
      </div>
      <div className="room__body">
        <p className="room__kind">{room.isPrivate ? `Private room · sleeps ${room.maxGuests}` : 'Shared pod room · priced per bed'}</p>
        <h4 className="room__name">{room.name}</h4>
        {room.bullets.length > 0 && (
          <ul className="room__bullets">
            {room.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        {room.left <= 3 && <p className="room__left">Only {plural(room.left, unit)} left for these dates</p>}
      </div>
      <div className="room__price">
        {room.plan && <p className="room__plan">{room.plan}</p>}
        <p className="room__night">
          {room.wasPerNight && (
            <s>
              <span className="sr-only">Was </span>
              {formatAUD(room.wasPerNight)}
            </s>
          )}
          <strong>{formatAUD(room.perNight)}</strong>
          <span> / night</span>
        </p>
        <p className="room__total">
          {formatAUD(room.total)} for {plural(nights, 'night')}, per {unit}
          {bedsTotal && <> · {formatAUD(room.total * guests)} for {guests} beds</>}
        </p>
        <a className="btn btn--cta" href={bookingUrl(slug, query, utm)}>
          Book this {room.isPrivate ? 'room' : 'pod'} <Icon name="arrow" />
        </a>
        <p className="room__handoff">You’ll confirm and pay on azzurrohotels.com</p>
      </div>
    </li>
  );
}

function Skeleton() {
  return (
    <ul className="rooms" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <li className="room room--skeleton" key={i}>
          <div className="room__media sk" />
          <div className="room__body">
            <div className="sk sk--line" />
            <div className="sk sk--title" />
            <div className="sk sk--line" />
          </div>
          <div className="room__price">
            <div className="sk sk--price" />
            <div className="sk sk--btn" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Results({ ref, query, availability, utm, onSearchProperty, onEdit }) {
  const [filter, setFilter] = useState('all');
  const list = useRef(null);
  const { status, groups, retry } = availability;
  const nights = nightsBetween(query.checkIn, query.checkOut);
  const guests = Number(query.guests);
  const single = propertyBySlug(query.property);
  const stay = `${formatStay(query.checkIn, query.checkOut)} · ${plural(nights, 'night')} · ${plural(guests, 'guest')}`;

  // Cheapest location first when searching all of them.
  const shown = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, visible: g.rooms.filter(matches(filter)) }))
        .sort((a, b) => (a.rooms[0]?.perNight ?? Infinity) - (b.rooms[0]?.perNight ?? Infinity)),
    [groups, filter],
  );
  const count = shown.reduce((n, g) => n + g.visible.length, 0);
  const cheapest = Math.min(...shown.flatMap((g) => g.visible.map((r) => r.perNight)));

  // New content above the fold-out sections: animate rooms in and let scroll animations re-measure.
  useEffect(() => {
    loadMotion()
      .then((m) => m?.revealRooms(status === 'ready' ? list.current : null))
      .catch(() => {});
  }, [status, groups, filter]);

  let summary = 'Checking live availability…';
  if (status === 'error') summary = 'Live prices didn’t load.';
  if (status === 'ready') summary = count ? `${plural(count, 'room type')} available from ${formatAUD(cheapest)} a night.` : 'Nothing available for these dates.';

  const others = PROPERTIES.filter((p) => p.slug !== query.property);

  return (
    <section className="results" id="results" ref={ref} aria-labelledby="results-title" aria-busy={status === 'loading'}>
      <div className="wrap">
        <header className="results__head">
          <div>
            <p className="eyebrow">Live availability</p>
            <h2 id="results-title" tabIndex={-1}>
              {single ? `Azzurro ${single.name}` : 'All Azzurro locations'}
            </h2>
            <p className="results__stay">
              {stay}
              <button type="button" className="link" onClick={onEdit}>
                Change dates
              </button>
            </p>
          </div>
          <div className="filters" role="group" aria-label="Room type">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </header>

        <p className="results__summary" role="status">
          {summary}
        </p>

        <div ref={list}>
          {status === 'loading' && <Skeleton />}

          {status === 'error' && (
            <div className="notice" role="alert">
              <h3>We couldn’t load live prices just now.</h3>
              <p>Your dates are fine; the price check didn’t answer. Try again, or open the same dates on azzurrohotels.com.</p>
              <div className="notice__actions">
                <button type="button" className="btn btn--cta" onClick={retry}>
                  Try again
                </button>
                {(single ? [single] : PROPERTIES).map((p) => (
                  <a key={p.slug} className="btn btn--ghost" href={bookingUrl(p.slug, query, utm)}>
                    {p.name} rooms <Icon name="external" size={16} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {status === 'ready' &&
            shown.map((g) => {
              const p = propertyBySlug(g.slug);
              return (
                <section className="results__group" key={g.slug} aria-labelledby={`group-${g.slug}`}>
                  <header className="results__group-head">
                    <h3 id={`group-${g.slug}`}>
                      {p.name} {p.area !== p.name && <span>{p.area}</span>}
                    </h3>
                    <a className="link" href={bookingUrl(g.slug, query, utm)}>
                      Open on azzurrohotels.com <Icon name="external" size={16} />
                    </a>
                  </header>

                  {g.error && (
                    <div className="notice">
                      <p>Prices for {p.name} didn’t load.</p>
                      <div className="notice__actions">
                        <button type="button" className="btn btn--ghost" onClick={retry}>
                          Try again
                        </button>
                      </div>
                    </div>
                  )}

                  {!g.error && g.visible.length > 0 && (
                    <ul className="rooms">
                      {g.visible.map((room) => (
                        <RoomRow key={room.id} room={room} slug={g.slug} query={query} utm={utm} nights={nights} guests={guests} />
                      ))}
                    </ul>
                  )}

                  {!g.error && g.visible.length === 0 && (
                    <div className="notice">
                      {g.rooms.length > 0 ? (
                        <>
                          <p>No {filter === 'private' ? 'private rooms' : 'shared pods'} left here for these dates.</p>
                          <div className="notice__actions">
                            <button type="button" className="btn btn--ghost" onClick={() => setFilter('all')}>
                              Show all rooms
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p>{p.name} is fully booked for these dates.</p>
                          <div className="notice__actions">
                            {single &&
                              others.map((o) => (
                                <button key={o.slug} type="button" className="btn btn--ghost" onClick={() => onSearchProperty(o.slug)}>
                                  Try {o.name}
                                </button>
                              ))}
                            <button type="button" className="btn btn--ghost" onClick={onEdit}>
                              Change dates
                            </button>
                            <a className="btn btn--ghost" href={CONTACT.whatsapp} target="_blank" rel="noopener">
                              Ask us on WhatsApp
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      </div>
    </section>
  );
}
