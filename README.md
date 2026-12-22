# Azzurro Hotels: booking landing page

A React landing page that sends visitors into the existing Azzurro booking flow on azzurrohotels.com. It shows live rooms and prices from Azzurro's own availability API. It never takes payment and never pretends to confirm a booking.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173 (proxies the availability API)
npm test          # booking logic: dates, validation, deep links, API parsing
npm run build     # client build + server prerender into dist/
npm run preview   # serve dist/ with the API proxy
npm run images    # regenerate public/img/ from assets-src/ (only after changing photos)
```

## How booking works

1. The visitor picks a location (or all three), dates and guests.
2. The page calls `GET /api/campaign/availability?slug=&checkIn=&checkOut=&guests=`. This is the same endpoint azzurrohotels.com uses. It shows the bookable room types for those dates, cheapest first, with the real nightly rate, the stay total, any discounted "was" price and the number of beds or rooms left.
3. "Book this pod" opens `https://www.azzurrohotels.com/properties/{slug}?checkIn=&checkOut=&guests=` with the dates filled in. The guest picks the room and pays on Azzurro's checkout, which is Cloudbeds-backed.
4. The visitor's own `utm_*` parameters are passed through to the booking site. Without them, the link is tagged `utm_source=landing`.
5. If the API fails, the page says so, offers a retry, and links to the same dates on azzurrohotels.com. The booking path never dead-ends.

Searches are kept in the URL (`?property=&checkIn=&checkOut=&guests=`). An ad or shared link with dates in it runs the search on arrival.

## Deploying

The availability API sends no CORS headers, so the browser must call it on the page's own origin:

- **Hosted on azzurrohotels.com** (for example under `/stay`): nothing to do.
- **Hosted elsewhere:** rewrite `/api/campaign/*` to `https://www.azzurrohotels.com/api/campaign/*`. `public/_redirects` already does this on Netlify; on other hosts, add the equivalent rule. Or set `VITE_API_BASE` to a proxy URL at build time.

`public/_headers` caches hashed `/assets/*` for a year and `/img/*` for 30 days (Netlify syntax).

## Structure

```
src/
  lib/data.js            every business fact on the page (verified from azzurrohotels.com, 22 Dec 2026)
  lib/booking.js         pure logic: Sydney dates, validation, deep links, API client + normaliser
  lib/booking.test.js    node:test checks for the above
  lib/useAvailability.js React hook: parallel fetches, abort, timeout, per-property errors, retry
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

- The opening curtain is plain CSS inlined in `index.html`. It starts on the first painted frame, plays once per visit (sessionStorage) and is skipped for reduced motion. It never waits for JavaScript.

- The page is prerendered, so text, form and hero photo paint before JavaScript arrives, and React hydrates afterwards.
- Critical JavaScript is about 81 KB gzipped (React and the app).
- GSAP (about 48 KB) loads after the page is interactive, and never loads for reduced-motion users.
- Three.js (about 135 KB) draws the hero slider's curtain transitions. It loads after `load` and idle, only when motion is allowed, Save-Data is off, the connection isn't 2G and the device has at least 4 cores and 4 GB. Pixel ratio is capped (1.5 desktop, 1.25 touch), drawing pauses when the hero is off screen, and if the WebGL context is lost the DOM slider underneath takes over (crossfade with a CSS slow zoom).
- Images are WebP in 480, 800, 1200, 1600 and 1920 widths with `srcset`/`sizes` and intrinsic width and height. Everything below the fold is lazy, and the hero is preloaded on desktop.
- Live "from" prices for each location load only when that section approaches the viewport.

## Before launch

- Re-check the figures in `src/lib/data.js`, especially the Google ratings (4.7 overall; 4.8 / 4.7 / 4.8 per property with 127+ / 212+ / 156+ reviews) and the three review quotes. They are exact sentences from Google reviews shown on azzurrohotels.com on 22 Dec 2026. Azzurro's own pages disagree on some numbers (Wi-Fi speed, "from" price), so the page avoids those numbers and uses live prices instead.
- The photos in `assets-src/` are Azzurro's own site images, used as placeholders. Swap in final photography and run `npm run images`.
