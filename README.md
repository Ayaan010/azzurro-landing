# Azzurro Hotels: booking landing page

A React landing page that sends visitors into the existing Azzurro booking flow on azzurrohotels.com. It shows room types and nightly rates from a hard-coded snapshot (`src/lib/rooms.js`). It never takes payment and never pretends to confirm a booking.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # booking logic: dates, validation, deep links, room rates
npm run build     # client build + server prerender into dist/
npm run preview   # serve dist/
npm run images    # regenerate public/img/ from assets-src/ (only after changing photos)
```

## How booking works

1. The visitor picks a location (or all three), dates and guests.
2. The page lists each location's room types from `src/lib/rooms.js`, cheapest first, with the nightly rate, the stay total (rate × nights) and the discounted "was" price. The rates are hard-coded (copied from azzurrohotels.com on 22 Dec 2026, for 13 Jan 2027), so they don't change with dates and show no "rooms left". The page says the exact price and availability are confirmed on azzurrohotels.com. The rooms section shows on every visit: the link's dates if it has valid ones, otherwise tonight at every location. In the results, visitors switch location (tabs with each one's "from" price), filter by room type (shared, private, female-only from the room names), change nights and guests in place (totals and the URL update without moving the page), and browse each room's photos (swipe, or move the mouse across; photos after the first load only when someone touches that gallery).
3. "Book this pod" opens `https://www.azzurrohotels.com/properties/{slug}?checkIn=&checkOut=&guests=` with the dates filled in. The guest picks the room and pays on Azzurro's checkout, which is Cloudbeds-backed.
4. The visitor's own `utm_*` parameters are passed through to the booking site. Without them, the link is tagged `utm_source=landing`.

Searches are kept in the URL (`?property=&checkIn=&checkOut=&guests=`). An ad or shared link with dates in it runs the search on arrival.

## Deploying

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/pages.yml`, served from `/<repo>/` via `BASE_PATH`). The site is fully static, with no API calls. To update prices, edit `src/lib/rooms.js` (AUD cents, taxes included).

`public/_headers` caches hashed `/assets/*` for a year and `/img/*` for 30 days (Netlify syntax).

## Structure

```
src/
  lib/data.js            every business fact on the page (verified from azzurrohotels.com, 22 Dec 2026)
  lib/booking.js         pure logic: Sydney dates, validation, deep links, room rates for a stay
  lib/booking.test.js    node:test checks for the above
  lib/rooms.js           hard-coded room types, nightly rates and photos (`images`, cover first) per property
  lib/motion.js          all GSAP / ScrollTrigger / SplitText animation (lazy chunk)
  lib/loadMotion.js      loads motion.js only when prefers-reduced-motion allows it
  components/            one component per section
  components/Hero.jsx    location slider: numbered tabs whose progress line drives autoplay (a CSS animation, so pausing
                         is exact), pause button, letter-by-letter title; its button searches the location on screen
  components/HeroCurtain.jsx  Three.js renderer for the slider's curtain transitions (lazy chunk)
  App.jsx                search state, URL sync, scroll/focus to results
scripts/images.mjs       sharp: responsive WebP sizes + images.json (dimensions for zero layout shift)
scripts/prerender.mjs    writes the server-rendered HTML into dist/index.html
```

## Performance

- The opening curtain is plain CSS inlined in `index.html`. It starts on the first painted frame, plays on every open and refresh (not when coming Back to the page) and is skipped for reduced motion. It never waits for JavaScript. A refresh starts from the top, so it looks like a fresh visit: `history.scrollRestoration` is set to manual when the page is left (Chrome reads it then), and coming Back restores the saved position from `sessionStorage` instead.

- The page is prerendered, so text, form and hero photo paint before JavaScript arrives, and React hydrates afterwards.
- Critical JavaScript is about 81 KB gzipped (React and the app).
- GSAP (about 48 KB) loads after the page is interactive, and never loads for reduced-motion users.
- Three.js (about 135 KB) draws the hero slider's curtain transitions. It loads after `load` and idle, only when motion is allowed, Save-Data is off, the connection isn't 2G and the device has at least 4 cores and 4 GB. Pixel ratio is capped (1.5 desktop, 1.25 touch), drawing pauses when the hero is off screen, and if the WebGL context is lost the DOM slider underneath takes over (crossfade with a CSS slow zoom).
- Images are WebP in 480, 800, 1200, 1600 and 1920 widths with `srcset`/`sizes` and intrinsic width and height. Everything below the fold is lazy, and the hero is preloaded on desktop.

## Before launch

- Re-check the figures in `src/lib/data.js`, especially the Google ratings (4.7 overall; 4.8 / 4.7 / 4.8 per property with 127+ / 212+ / 156+ reviews) and the three review quotes. They are exact sentences from Google reviews shown on azzurrohotels.com on 22 Dec 2026. Azzurro's own pages disagree on some numbers (Wi-Fi speed, "from" price), so the page avoids those numbers and uses the room rates in `src/lib/rooms.js` instead. Re-check those rates too.
- The photos in `assets-src/` are Azzurro's own site images, used as placeholders. Swap in final photography and run `npm run images`.
