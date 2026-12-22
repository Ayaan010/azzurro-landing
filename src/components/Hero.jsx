import { Fragment, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../lib/data.js';
import { Img } from './Img.jsx';
import { Icon } from './Icon.jsx';

// Three.js only downloads on devices that can afford it, after the page has finished loading.
const HeroCurtain = lazy(() => import('./HeroCurtain.jsx'));

const SLIDE_MS = 7000;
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

// One span per letter so each can rise on its own; words stay whole when the title wraps.
function Letters({ text }) {
  let n = 0;
  return text.split(' ').map((word, w) => (
    <Fragment key={w}>
      {w > 0 && ' '}
      <span className="hero__word">
        {[...word].map((ch, c) => (
          <span key={c} className="hero__char" style={{ '--i': n++ }}>
            {ch}
          </span>
        ))}
      </span>
    </Fragment>
  ));
}

export function Hero({ onBook }) {
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false); // first slide's entrance belongs to GSAP; later ones to CSS
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [mounted, setMounted] = useState(() => new Set([0, 1])); // slides rendered so far (current + next)
  const [webgl, setWebgl] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const section = useRef(null);
  const go = useCallback((i) => {
    setMoved(true);
    setIndex(wrapIndex(i));
  }, []);

  // Keep the current and next slide in the DOM so the next photo is already loaded when it's needed.
  useEffect(() => {
    setMounted((m) => (m.has(index) && m.has(wrapIndex(index + 1)) ? m : new Set([...m, index, wrapIndex(index + 1)])));
  }, [index]);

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

  const slide = HERO_SLIDES[index];

  return (
    <section
      className={`hero${glReady ? ' hero--gl' : ''}`}
      id="top"
      ref={section}
      data-moved={moved || undefined}
      aria-labelledby="hero-title"
    >
      <div className="hero__stage" role="region" aria-roledescription="carousel" aria-label="Azzurro locations">
        {HERO_SLIDES.map(
          (s, i) =>
            mounted.has(i) && (
              <div
                key={s.image}
                className={`hero__slide${i === index ? ' is-active' : ''}`}
                data-image={s.image}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${COUNT}: ${s.tab}`}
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
        <div className="hero__center">
          <h1 id="hero-title" className="hero__eyebrow" data-intro>
            Pod hotels &amp; hostel in Sydney
          </h1>
          <div aria-live={paused ? 'polite' : 'off'}>
            {/* Keyed by slide: a new slide remounts its copy, which replays the CSS entrance. */}
            <div className="hero__copy" key={index}>
              <p className="hero__title">
                <span className="sr-only">{slide.title}</span>
                <span aria-hidden="true">
                  <Letters text={slide.title} />
                </span>
              </p>
              <p className="hero__kicker" data-intro>
                <span>{slide.kicker}</span>
              </p>
              <p className="hero__text" data-intro>
                {slide.text}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--cta hero__cta"
            data-intro
            onClick={() => onBook(slide.slug)}
            aria-label={slide.slug === 'any' ? undefined : `Check availability at ${slide.title}`}
          >
            Check availability <Icon name="arrow" />
          </button>
        </div>

        <div className="hero__bottom" data-intro>
          <ol className="hero__tabs">
            {HERO_SLIDES.map((s, i) => (
              <li key={s.image}>
                <button type="button" className="hero__tab" aria-label={s.tab} aria-current={i === index || undefined} onClick={() => go(i)}>
                  <span className="hero__line">
                    {i === index && (
                      // Autoplay: when this line finishes filling, the next slide shows. Pausing the line pauses the slider.
                      <span
                        key={index}
                        className="hero__fill"
                        style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused || offscreen ? 'paused' : 'running' }}
                        onAnimationEnd={() => go(index + 1)}
                      />
                    )}
                  </span>
                  <span className="hero__num">{pad(i + 1)}</span>
                  <span className="hero__tab-label">{s.tab}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="hero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        </div>
        <a className="hero__scroll" href="#book" aria-label="Scroll to dates and guests">
          <Icon name="right" />
          <Icon name="right" />
        </a>
      </div>
    </section>
  );
}
