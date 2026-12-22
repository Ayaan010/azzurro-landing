import { useEffect, useRef, useState } from 'react';
import { CONTACT } from '../lib/data.js';
import { Icon } from './Icon.jsx';

const NAV = [
  { href: '#book', label: 'Rooms & prices' },
  { href: '#included', label: 'What’s included' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#locations', label: 'Locations' },
  { href: '#faq', label: 'FAQ' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Solid after the top of the page; slides away on scroll down and back on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let queued = false;
    const update = () => {
      const y = window.scrollY;
      const el = ref.current;
      el.classList.toggle('is-scrolled', y > 8);
      el.classList.toggle('is-hidden', y > last && y > 480 && !el.dataset.open);
      last = y;
      queued = false;
    };
    const onScroll = () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="header" ref={ref} data-open={open || undefined}>
      <div className="header__inner">
        <a className="brand" href="#top" aria-label="Azzurro, back to top" onClick={close}>
          Azzurro<span>.</span>
        </a>
        <nav id="site-nav" className="nav" aria-label="Main">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={close}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <a className="nav__contact" href={CONTACT.whatsapp} target="_blank" rel="noopener">
            <Icon name="chat" /> WhatsApp us
          </a>
        </nav>
        <a className="btn btn--cta btn--sm header__cta" href="#book" onClick={close}>
          Check availability
        </a>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? 'close' : 'menu'} size={24} />
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
    </header>
  );
}
