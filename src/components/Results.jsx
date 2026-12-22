import { useEffect, useMemo, useRef, useState } from 'react';
import { PROPERTIES, propertyBySlug } from '../lib/data.js';
import { addDays, bookingUrl, formatAUD, formatStay, nightsBetween, MAX_GUESTS } from '../lib/booking.js';
import { useAvailability } from '../lib/useAvailability.js';
import { loadMotion } from '../lib/loadMotion.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

const TYPES = [
  { id: 'all', label: 'All rooms', test: () => true },
  { id: 'shared', label: 'Shared pods', test: (r) => !r.isPrivate },
  { id: 'private', label: 'Private rooms', test: (r) => r.isPrivate },
  // From Azzurro's own room names, e.g. "FEMALE ONLY Pod Room 6 people bedroom".
  { id: 'female', label: 'Female-only', test: (r) => /female/i.test(r.name) },
];
const PLACES = [{ slug: 'all', name: 'All locations' }, ...PROPERTIES];
const PREVIEW = 3; // rooms per location before "Show more", when every location is listed
const MAX_NIGHTS = 30;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cheapestOf = (rooms) => (rooms.length ? Math.min(...rooms.map((r) => r.perNight)) : null);

/** Swipe on touch, scrub with the mouse. Photos after the first only load once someone reaches for them. */
function Gallery({ images, name }) {
  const [armed, setArmed] = useState(false);
  const [at, setAt] = useState(0);
  const track = useRef(null);
  const many = images.length > 1;
  const show = (i) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'instant' });
  const arm = () => setArmed(true);

  return (
    <div
      className="room__media gallery"
      onPointerEnter={arm}
      onTouchStart={arm}
      onFocus={arm}
      onPointerMove={(e) => {
        if (!many || e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        show(Math.min(images.length - 1, Math.floor(((e.clientX - box.left) / box.width) * images.length)));
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && show(0)}
    >
      <div
        className="gallery__track"
        ref={track}
        tabIndex={many ? 0 : undefined}
        role={many ? 'region' : undefined}
        aria-label={many ? `${images.length} photos of ${name}` : undefined}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {(armed ? images : images.slice(0, 1)).map((src, i) => (
          <img key={i} src={src} alt="" loading="lazy" decoding="async" width="1024" height="768" />
        ))}
      </div>
      {many && (
        <>
          <span className="gallery__count" aria-hidden="true">
            {at + 1} / {images.length}
          </span>
          <span className="gallery__dots" aria-hidden="true">
            {images.map((_, i) => (
              <i key={i} className={i === at ? 'is-on' : undefined} />
            ))}
          </span>
        </>
      )}
    </div>
  );
}

function Stepper({ label, unit, value, min, max, onChange }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer ${unit}s`}>
        <Icon name="minus" size={18} />
      </button>
      <output aria-live="polite">
        <span key={value}>{plural(value, unit)}</span>
      </output>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More ${unit}s`}>
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}

function RoomRow({ room, slug, query, utm, nights, guests }) {
  const unit = room.isPrivate ? 'room' : 'bed';
  const bedsTotal = !room.isPrivate && guests > 1;
  const images = room.images?.length ? room.images : room.image ? [room.image] : [];
  return (
    <li className="room">
      {images.length ? (
        <Gallery images={images} name={room.name} />
      ) : (
        <div className="room__media">
          <Img name={propertyBySlug(slug).image} alt="" sizes="(min-width: 760px) 280px, 100vw" />
        </div>
      )}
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
        {/* Keyed so the total flashes in again whenever nights or guests change. */}
        <p className="room__total" key={`${nights}-${guests}`}>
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

export function Results({ ref, query, utm, onChangeStay, onEdit }) {
  // Every location is loaded so the tabs can compare them; the searched location is the starting tab.
  const everywhere = useMemo(() => ({ ...query, property: 'any' }), [query]);
  const { status, groups } = useAvailability(everywhere);
  const [place, setPlace] = useState(query.property === 'any' ? 'all' : query.property);
  const [type, setType] = useState('all');
  const [open, setOpen] = useState(() => new Set());
  const list = useRef(null);
  const nights = nightsBetween(query.checkIn, query.checkOut);
  const guests = Number(query.guests);
  const kind = TYPES.find((t) => t.id === type);
  const inPlace = (slug) => groups.filter((g) => slug === 'all' || g.slug === slug);

  const typeCount = (t) => inPlace(place).reduce((n, g) => n + g.rooms.filter(t.test).length, 0);
  const placeRooms = (slug) => inPlace(slug).flatMap((g) => g.rooms.filter(kind.test));
  // Cheapest location first; with every location listed, ones with nothing of this type drop out.
  const shown = inPlace(place)
    .map((g) => ({ ...g, visible: g.rooms.filter(kind.test) }))
    .filter((g) => g.visible.length || place !== 'all')
    .sort((a, b) => (cheapestOf(a.visible) ?? Infinity) - (cheapestOf(b.visible) ?? Infinity));
  const count = shown.reduce((n, g) => n + g.visible.length, 0);
  const active = propertyBySlug(place);

  // Rooms rise in whenever the list changes; "Show more" only needs scroll positions re-measured.
  useEffect(() => {
    loadMotion()
      .then((m) => m?.revealRooms(status === 'ready' ? list.current : null))
      .catch(() => {});
  }, [status, groups, type, place]);
  useEffect(() => {
    loadMotion()
      .then((m) => m?.revealRooms(null))
      .catch(() => {});
  }, [open]);

  const summary =
    status !== 'ready'
      ? 'Loading rooms…'
      : count
        ? `${plural(count, 'room type')} from ${formatAUD(cheapestOf(shown.flatMap((g) => g.visible)))} a night. Exact price and availability are confirmed on azzurrohotels.com.`
        : 'Nothing matches here. Try another location or room type.';

  return (
    <section className="results" id="results" ref={ref} aria-labelledby="results-title">
      <div className="wrap">
        <header className="results__head">
          <div>
            <p className="eyebrow">Rooms &amp; prices</p>
            <h2 id="results-title" tabIndex={-1}>
              {active ? `Azzurro ${active.name}` : 'All Azzurro locations'}
            </h2>
            <p className="results__stay">
              {formatStay(query.checkIn, query.checkOut)}
              <button type="button" className="link" onClick={onEdit}>
                Change dates
              </button>
            </p>
          </div>
          <div className="results__steppers">
            <Stepper label="Nights" unit="night" value={nights} min={1} max={MAX_NIGHTS} onChange={(n) => onChangeStay({ checkOut: addDays(query.checkIn, n) })} />
            <Stepper label="Guests" unit="guest" value={guests} min={1} max={MAX_GUESTS} onChange={(n) => onChangeStay({ guests: String(n) })} />
          </div>
        </header>

        <div className="results__bar">
          <div className="places" role="group" aria-label="Location">
            <div className="places__track" style={{ '--at': PLACES.findIndex((p) => p.slug === place) }}>
              {PLACES.map((p) => {
                const rooms = placeRooms(p.slug);
                return (
                  <button key={p.slug} type="button" className="place" aria-pressed={place === p.slug} onClick={() => setPlace(p.slug)}>
                    <span className="place__name">{p.name}</span>
                    <span className="place__from">
                      {rooms.length ? (
                        <>
                          from <strong>{formatAUD(cheapestOf(rooms))}</strong> · {plural(rooms.length, 'room')}
                        </>
                      ) : (
                        'None of this type'
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="chips" role="group" aria-label="Room type">
            {TYPES.map((t) => {
              const n = typeCount(t);
              return (
                <button key={t.id} type="button" aria-pressed={type === t.id} disabled={!n && type !== t.id} onClick={() => setType(t.id)}>
                  {t.label} <span>{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="results__summary" role="status">
          {summary}
        </p>

        <div ref={list}>
          {status === 'ready' &&
            shown.map((g) => {
              const p = propertyBySlug(g.slug);
              const collapsed = shown.length > 1 && !open.has(g.slug) && g.visible.length > PREVIEW;
              const rooms = collapsed ? g.visible.slice(0, PREVIEW) : g.visible;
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

                  {rooms.length > 0 ? (
                    <ul className="rooms">
                      {rooms.map((room) => (
                        <RoomRow key={room.id} room={room} slug={g.slug} query={query} utm={utm} nights={nights} guests={guests} />
                      ))}
                    </ul>
                  ) : (
                    <div className="notice">
                      <p>
                        No {kind.label.toLowerCase()} at {p.name}.
                      </p>
                      <div className="notice__actions">
                        <button type="button" className="btn btn--ghost" onClick={() => setType('all')}>
                          Show all rooms
                        </button>
                      </div>
                    </div>
                  )}

                  {collapsed && (
                    <button type="button" className="btn btn--ghost results__more" onClick={() => setOpen((s) => new Set(s).add(g.slug))}>
                      Show {g.visible.length - PREVIEW} more at {p.name} <Icon name="plus" size={18} />
                    </button>
                  )}
                </section>
              );
            })}
        </div>
      </div>
    </section>
  );
}
