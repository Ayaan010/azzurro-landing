import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { CONTACT, RATING, HERO_SLIDES } from '../lib/data.js';
import { BookingForm } from './BookingForm.jsx';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

// Three.js only downloads on devices that can afford it, after the page has finished loading.
const HeroCurtain = lazy(() => import('./HeroCurtain.jsx'));

const SLIDE_MS = 6500;
const IMAGES = HERO_SLIDES.map((s) => s.image);
const COUNT = HERO_SLIDES.length;
const pad = (n) => String(n).padStart(2, '0');
const wrapIndex = (i) => ((i % COUNT) + COUNT) % COUNT;

function canRunWebGL() {
  const conn = navigator.connection;
  return (
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    'WebGL2RenderingContext' in window &&
    !conn?.saveData &&
    !/(^|-)2g$/.test(conn?.effectiveType ?? '') &&
    (navigator.hardwareConcurrency ?? 4) >= 4 &&
    (navigator.deviceMemory ?? 4) >= 4
  );
}

export function Hero({ values, errors, today, formRef, onChange, onSubmit }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // the visitor pressed pause
  const [formActive, setFormActive] = useState(false); // never move the photos while someone is booking
  const [offscreen, setOffscreen] = useState(false);
  const [mounted, setMounted] = useState(() => new Set([0, 1])); // slides rendered so far (current + next)
  const [webgl, setWebgl] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const section = useRef(null);
  const go = useCallback((i) => setIndex(wrapIndex(i)), []);

  // Keep the current and next slide in the DOM so the next photo is already loaded when it's needed.
  useEffect(() => {
    setMounted((m) => (m.has(index) && m.has(wrapIndex(index + 1)) ? m : new Set([...m, index, wrapIndex(index + 1)])));
  }, [index]);

  // Choosing a location in the booking form shows that property.
  useEffect(() => {
    const i = HERO_SLIDES.findIndex((s) => s.slug === values.property);
    if (i >= 0) setIndex(i);
  }, [values.property]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!canRunWebGL()) return undefined;
    let idle;
    const start = () => {
      idle = (window.requestIdleCallback ?? ((cb) => setTimeout(cb, 250)))(() => setWebgl(true));
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      (window.cancelIdleCallback ?? clearTimeout)(idle);
    };
  }, []);

  const holding = paused || formActive || offscreen;
  const slide = HERO_SLIDES[index];

  return (
    <section className={`hero${glReady ? ' hero--gl' : ''}`} id="top" ref={section} aria-labelledby="hero-title">
      <div className="hero__stage" role="region" aria-roledescription="carousel" aria-label="Photos of Azzurro">
        {HERO_SLIDES.map(
          (s, i) =>
            mounted.has(i) && (
              <div
                key={s.image}
                className={`hero__slide${i === index ? ' is-active' : ''}`}
                data-image={s.image}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${COUNT}: ${s.caption}`}
                aria-hidden={i !== index}
              >
                <Img name={s.image} alt={s.alt} sizes="100vw" priority={i === 0} />
              </div>
            ),
        )}
        {webgl && (
          <Suspense fallback={null}>
            <HeroCurtain
              images={IMAGES}
              index={index}
              duration={SLIDE_MS}
              onReady={() => setGlReady(true)}
              onFail={() => {
                setWebgl(false);
                setGlReady(false);
              }}
            />
          </Suspense>
        )}
        <div className="hero__scrim" />
      </div>

      <div className="hero__layout">
        <div className="hero__copy">
          <p className="eyebrow" data-intro>
            Pod hotel &amp; hostel · Sydney
          </p>
          <h1 id="hero-title" className="hero__title">
            Sleep behind your own curtain, <em>in the heart of Sydney.</em>
          </h1>
        </div>

        <div className="hero__sub" data-intro>
          <p className="hero__lede">
            Curtained pods, female-only rooms and private rooms in Potts Point, Surry Hills and Pyrmont. Live prices, taxes included.
          </p>
          <ul className="hero__trust">
            <li>
              <Icon name="star" /> Rated {RATING.score}/{RATING.outOf} on {RATING.source}
            </li>
            <li>
              <Icon name="chat" />
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener">
                WhatsApp us 24/7
              </a>
            </li>
          </ul>
        </div>

        <div className="hero__controls" data-intro>
          <p className="hero__caption" aria-live={paused ? 'polite' : 'off'}>
            <span className="hero__count">
              {pad(index + 1)}
              <span> / {pad(COUNT)}</span>
            </span>
            <span className="hero__caption-mask">
              <span className="hero__caption-text" key={index}>
                {slide.caption}
                <small>{slide.place}</small>
              </span>
            </span>
          </p>
          <div className="hero__nav">
            <ol className="hero__bars">
              {HERO_SLIDES.map((s, i) => (
                <li key={s.image}>
                  <button type="button" aria-label={`Show photo ${i + 1}: ${s.caption}`} aria-current={i === index || undefined} onClick={() => go(i)}>
                    <span className={`hero__bar${i < index ? ' is-done' : ''}`}>
                      {i === index && (
                        // Autoplay: when this bar finishes filling, the next slide shows. Pausing the bar pauses the slider.
                        <span
                          key={index}
                          className="hero__fill"
                          style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: holding ? 'paused' : 'running' }}
                          onAnimationEnd={() => go(index + 1)}
                        />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="hero__arrows">
              <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo">
                <Icon name="left" />
              </button>
              <button type="button" className="hero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
                <Icon name={paused ? 'play' : 'pause'} />
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label="Next photo">
                <Icon name="right" />
              </button>
            </div>
          </div>
        </div>

        <div
          className="hero__book"
          data-intro
          onFocus={() => setFormActive(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFormActive(false)}
        >
          <BookingForm values={values} errors={errors} today={today} onChange={onChange} onSubmit={onSubmit} formRef={formRef} />
        </div>
      </div>
    </section>
  );
}
