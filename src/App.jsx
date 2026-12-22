import { useCallback, useEffect, useRef, useState } from 'react';
import { todayInSydney, searchFromParams, validateSearch, attribution, addDays, defaultSearch } from './lib/booking.js';
import { loadMotion } from './lib/loadMotion.js';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { BookingForm } from './components/BookingForm.jsx';
import { Results } from './components/Results.jsx';
import { Included } from './components/Included.jsx';
import { Ticker } from './components/Ticker.jsx';
import { Answers } from './components/Answers.jsx';
import { Reviews } from './components/Reviews.jsx';
import { Locations } from './components/Locations.jsx';
import { Faq } from './components/Faq.jsx';
import { FinalCta } from './components/FinalCta.jsx';
import { Footer } from './components/Footer.jsx';
import { StickyBar } from './components/StickyBar.jsx';

// Dates stay empty in the prerendered HTML and are filled on the client, so hydration always matches.
const INITIAL = { property: 'any', checkIn: '', checkOut: '', guests: '1' };
const SEARCH_KEYS = ['property', 'checkIn', 'checkOut', 'guests'];

function syncUrl(search) {
  const params = new URLSearchParams(window.location.search);
  SEARCH_KEYS.forEach((k) => params.set(k, search[k]));
  window.history.replaceState(null, '', `?${params}${window.location.hash}`);
}

export default function App() {
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [query, setQuery] = useState(null);
  const [today, setToday] = useState('');
  const [utm, setUtm] = useState([]);
  const formRef = useRef(null);
  const resultsRef = useRef(null);
  const scrollOnResults = useRef(false);

  // Animation is an enhancement: it arrives in its own chunk after the page is interactive.
  useEffect(() => {
    let cleanup;
    let cancelled = false;
    loadMotion()
      .then((m) => {
        if (m && !cancelled) cleanup = m.initMotion();
      })
      .catch(() => document.documentElement.classList.remove('intro'));
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  // Client start-up: Sydney "today", dates from a shared or ad link, campaign attribution.
  useEffect(() => {
    const t = todayInSydney();
    const params = new URLSearchParams(window.location.search);
    const initial = searchFromParams(params, t);
    setToday(t);
    setUtm(attribution(params));
    setValues(initial);
    // Rooms are always on show: the link's search if it's valid, otherwise tonight at every location.
    setQuery(Object.keys(validateSearch(initial, t)).length ? defaultSearch(t) : initial);
  }, []);

  const runSearch = useCallback(
    (next, { scroll = true } = {}) => {
      const errs = validateSearch(next, today || todayInSydney());
      setValues(next);
      setErrors(errs);
      const firstInvalid = SEARCH_KEYS.find((k) => errs[k]);
      if (firstInvalid) {
        formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
        return;
      }
      scrollOnResults.current = scroll;
      setQuery({ ...next });
      syncUrl(next);
    },
    [today],
  );

  // Bring results into view (and move focus for screen readers) once they're on the page.
  useEffect(() => {
    if (!query || !scrollOnResults.current || !resultsRef.current) return;
    scrollOnResults.current = false;
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    resultsRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    resultsRef.current.querySelector('h2')?.focus({ preventScroll: true });
  }, [query]);

  const updateField = (name, value) => {
    setValues((v) => {
      const next = { ...v, [name]: value };
      // Keep check-out after check-in when check-in moves past it.
      if (name === 'checkIn' && value && next.checkOut && value >= next.checkOut) next.checkOut = addDays(value, 1);
      return next;
    });
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
  };

  const searchProperty = (slug) => runSearch({ ...values, property: slug });
  // Nights or guests changed inside the results: search again without moving the page.
  const changeStay = (changes) => runSearch({ ...query, ...changes }, { scroll: false });
  const editSearch = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    formRef.current?.querySelector('select, input')?.focus({ preventScroll: true });
  };

  return (
    <>
      <a className="skip" href="#book">Skip to booking</a>
      <Header />
      <main>
        <Hero onBook={searchProperty} />
        <section className="book-band" aria-label="Dates and guests">
          <div className="wrap">
            <BookingForm values={values} errors={errors} today={today} onChange={updateField} onSubmit={() => runSearch(values)} formRef={formRef} />
          </div>
        </section>
        <Ticker />
        {query && (
          <Results
            key={query.property /* a new location search starts on its own tab */}
            ref={resultsRef}
            query={query}
            utm={utm}
            onChangeStay={changeStay}
            onEdit={editSearch}
          />
        )}
        <Included />
        <Answers />
        <Reviews />
        <Locations search={query ?? values} today={today} onPick={searchProperty} />
        <Faq />
        <FinalCta onPick={searchProperty} />
      </main>
      <Footer />
      <StickyBar formRef={formRef} />
    </>
  );
}
