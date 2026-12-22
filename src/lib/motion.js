// Page motion. Loaded after hydration, and only when the visitor allows motion (see loadMotion.js).
// Nothing in here is needed to search or book: it works on the server-rendered DOM via classes and data attributes.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
export { gsap };

// Only plays if the app started while the inline head script still holds the hero hidden ("intro").
// On slow connections that script has already shown everything, so the entrance is skipped.
// With the opening curtain (first visit), the headline rises as the curtains part; on later visits
// the photo itself opens from the centre instead.
function heroEntrance() {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  root.classList.remove('intro');
  const curtain = root.classList.contains('curtain-on');
  // The inline head script records when the curtain started; the headline rises as the panels part.
  const at = curtain ? Math.max(0, ((window.__curtainStart ?? 0) + 950 - performance.now()) / 1000) : 0;
  if (!curtain) {
    gsap.fromTo(
      '.hero__stage',
      { clipPath: 'inset(0% 50% 0% 50%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' },
    );
  }
  gsap.from('.hero__slide.is-active img', { scale: 1.35, duration: 2.4, ease: 'expo.out', delay: at + 0.15, clearProps: 'transform' });
  SplitText.create('.hero__title', {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, { yPercent: 115, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: at + (curtain ? 0.2 : 0.75) }),
  });
  gsap.from('[data-intro]', { autoAlpha: 0, y: 30, duration: 1, stagger: 0.1, delay: at + (curtain ? 0.45 : 1), ease: 'power3.out' });
}

// The strip of inclusions loops forever, runs faster while the page is being scrolled, and stops off screen.
function ticker() {
  const track = document.querySelector('.ticker__track');
  if (!track) return;
  const loop = gsap.to(track, { xPercent: -50, duration: 42, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.ticker',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
      gsap.to(loop, { timeScale: boost, duration: 0.15, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.4, ease: 'power2.out' }) });
    },
  });
}

// Content below the fold rises in, in small batches. Anything already on screen (or scrolled past) is left alone.
function reveals() {
  const below = gsap.utils.toArray('[data-reveal]').filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  gsap.set(below, { autoAlpha: 0, y: 32 });
  ScrollTrigger.batch(below, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, overwrite: true }),
  });
}

// "What you're paying for": the heading rises word by word and "every" is underlined; each amenity
// builds itself (rule draws across, icon draws its own lines, text follows); facts slide in under drawn rules.
// A giant "included" drifts behind the whole section with the scroll.
function included() {
  const section = document.querySelector('.included');
  if (!section) return;

  gsap.fromTo(
    '.included__word',
    { xPercent: 6 },
    { xPercent: -28, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
  );

  if (section.getBoundingClientRect().top < window.innerHeight) return; // already on screen at load: leave it still

  const title = SplitText.create('.included__title', { type: 'words', mask: 'words' });
  gsap
    .timeline({ scrollTrigger: { trigger: '.included .section-head', start: 'top 85%', once: true } })
    .from('.included .eyebrow', { autoAlpha: 0, y: 16, duration: 0.6, ease: 'power3.out' })
    .from(title.words, { yPercent: 115, duration: 1, stagger: 0.06, ease: 'expo.out' }, 0.1)
    .fromTo('.included__title em', { '--underline': 0 }, { '--underline': 1, duration: 0.9, ease: 'power3.inOut' }, '-=0.35');

  const items = gsap.utils.toArray('.included__item');
  gsap.set(items, { '--rule': 0 });
  gsap.set('.included__item path', { drawSVG: '0%' });
  gsap.set('.included__item h3, .included__item p', { autoAlpha: 0, y: 18 });
  ScrollTrigger.batch(items, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      batch.forEach((item, i) =>
        gsap
          .timeline({ delay: i * 0.12 })
          .to(item, { '--rule': 1, duration: 0.9, ease: 'power3.inOut' })
          .to(item.querySelectorAll('path'), { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, 0.15)
          .to(item.querySelectorAll('h3, p'), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.35),
      ),
  });

  const know = SplitText.create('.included__know-title', { type: 'lines', mask: 'lines' });
  gsap.from(know.lines, { yPercent: 110, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.included__know', start: 'top 85%', once: true } });

  const facts = gsap.utils.toArray('.included__fact');
  gsap.set(facts, { '--rule': 0 });
  gsap.set('.included__fact dt, .included__fact dd', { autoAlpha: 0, x: -18 });
  ScrollTrigger.batch(facts, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap
        .timeline()
        .to(batch, { '--rule': 1, duration: 0.8, stagger: 0.08, ease: 'power3.inOut' })
        .to(batch.flatMap((f) => [...f.children]), { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' }, 0.2),
  });
}

// Reviews: the score and review counts count up from zero, the stars fill, the quotes rise line by line
// under rules that draw across.
function reviews() {
  const section = document.querySelector('.reviews');
  if (!section || section.getBoundingClientRect().top < window.innerHeight) return;

  const counters = gsap.utils.toArray('[data-count]', section);
  const tl = gsap.timeline({ paused: true });
  counters.forEach((el, i) => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals);
    const n = { v: 0 };
    el.textContent = (0).toFixed(decimals);
    tl.to(n, { v: target, duration: i ? 1.6 : 2, ease: 'power3.out', onUpdate: () => (el.textContent = n.v.toFixed(decimals)) }, i ? 0.35 + i * 0.12 : 0);
  });
  gsap.set('.reviews__stars-fill', { clipPath: 'inset(0 100% 0 0)' });
  tl.to('.reviews__stars-fill', { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut' }, 0.2);
  tl.from('.reviews__big', { yPercent: 30, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }, 0);
  tl.from('.reviews__meta > *', { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.2);
  ScrollTrigger.create({ trigger: '.reviews__score', start: 'top 80%', once: true, onEnter: () => tl.play() });

  const quotes = gsap.utils.toArray('.reviews__quote');
  gsap.set(quotes, { '--rule': 0 });
  const lines = quotes.map((q) => SplitText.create(q.querySelector('blockquote p'), { type: 'lines', mask: 'lines' }).lines);
  gsap.set(lines.flat(), { yPercent: 110 });
  gsap.set('.reviews__by', { autoAlpha: 0 });
  ScrollTrigger.create({
    trigger: '.reviews__quotes',
    start: 'top 85%',
    once: true,
    onEnter: () =>
      quotes.forEach((q, i) =>
        gsap
          .timeline({ delay: i * 0.18 })
          .to(q, { '--rule': 1, duration: 0.9, ease: 'power3.inOut' })
          .to(lines[i], { yPercent: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out' }, 0.2)
          .to(q.querySelector('.reviews__by'), { autoAlpha: 1, duration: 0.6 }, 0.7),
      ),
  });
}

// Closing section: the same pleated curtains as the opening part with the scroll (scrubbed, so scrolling back
// closes them again), the photo settles, then the heading, copy and location rows arrive.
function finalCta() {
  const section = document.querySelector('.final');
  if (!section) return;
  const scrub = { trigger: section, start: 'top 90%', end: 'top 15%', scrub: 0.8 };
  gsap.set('.final__curtain', { visibility: 'visible' });
  gsap.to('.final .curtain__panel--left', { keyframes: { scaleX: [1, 0.14, 0.14], skewX: [0, 4, 0], xPercent: [0, 0, -101] }, ease: 'none', scrollTrigger: scrub });
  gsap.to('.final .curtain__panel--right', { keyframes: { scaleX: [1, 0.14, 0.14], skewX: [0, -4, 0], xPercent: [0, 0, 101] }, ease: 'none', scrollTrigger: { ...scrub } });
  gsap.fromTo('.final__stage img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: true } });

  if (section.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave the copy still

  const title = SplitText.create('.final__title', { type: 'words', mask: 'words' });
  const rows = gsap.utils.toArray('.final__places li');
  gsap.set(rows, { '--rule': 0 });
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: 'top 30%', once: true } })
    .from('.final .eyebrow', { autoAlpha: 0, y: 16, duration: 0.6, ease: 'power3.out' })
    .from(title.words, { yPercent: 115, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.05)
    .from('.final__lede, .final__actions', { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.35)
    .to(rows, { '--rule': 1, duration: 0.9, stagger: 0.12, ease: 'power3.inOut' }, 0.3)
    .from('.final__places button', { autoAlpha: 0, x: -30, duration: 0.9, stagger: 0.12, ease: 'expo.out' }, 0.45);
}

// Desktop: each property photo moves slightly slower than the page.
function locationParallax() {
  gsap.utils.toArray('.loc__media').forEach((media) => {
    gsap.fromTo(media.querySelector('img'), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: media, scrub: true } });
  });
}

export function initMotion() {
  const ctx = gsap.context(() => {
    heroEntrance();
    reveals();
    included();
    reviews();
    finalCta();
    ticker();
  });
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px)', () => {
    locationParallax();
  });
  return () => {
    mm.revert();
    ctx.revert();
  };
}

/** Results are inserted above other sections: stagger the rooms in and re-measure every trigger below. */
export function revealRooms(container) {
  const rooms = container?.querySelectorAll('.room:not(.room--skeleton)');
  if (rooms?.length) gsap.from(rooms, { autoAlpha: 0, y: 24, duration: 0.7, stagger: 0.05, ease: 'power3.out', clearProps: 'opacity,visibility,transform' });
  ScrollTrigger.refresh();
}
