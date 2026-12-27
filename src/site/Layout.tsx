// The frame of every public page: a bar across the top with the name carved like the lettering
// over a doorway, the pages, whether the bakery takes orders and the order itself, so the order
// is always in reach. On a phone the pages fold behind a button and an order bar waits at the
// bottom once something is in the bag. Plus the order drawer, the "added" toast and the footer.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MODE_NOTICES } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { demo, isSimulated } from '../lib/engine';
import { money, phone, price } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { Link, navigate, usePath } from '../lib/router';
import { cart, forgetMyOrders, menu } from '../lib/store';
import { CartPanel } from './Cart';
import { Mark } from './Mark';
import { StatusLine, statusWords } from './StatusLine';
import { MenuLink, UiContext, type Ui } from './ui';

/**
 * Demo and preview only: what this website is, in the engine's words, at the foot of every page.
 * Nothing sits over the website itself, no banner and no floating bar (owner decision 2026-12-15,
 * docs/DEMO-PRESENTATION.md): the checkout says it again above "Place order", and a viewer that
 * frames the demo carries its own controls (Profit Studio, Phase 08). Callers branch on the
 * build-time constant, so production never contains it.
 */
function DemoNotice() {
  const n = MODE_NOTICES[__RESTAURANT_MODE__ === 'demo' ? 'demo' : 'preview'];
  return <p className="footer-mode"><strong>{n.title}.</strong> {n.body}</p>;
}

const NAV = [{ to: '/our-day', label: 'Our bakers’ day' }, { to: '/visit', label: 'Visit' }, { to: '/track', label: 'Track an order' }];
/** Pages where the order is already the whole page: no order button, no phone bar. */
const ORDER_PAGES = ['/cart', '/checkout', '/order-placed'];
const SITE_IMAGES = ['top.photo', 'day.dough', 'day.oven', 'visit.image'];

export function Layout({ children }: { children: ReactNode }) {
  const { itemCount, lines } = useReadable(cart);
  const { menu: m, ordering } = useReadable(menu);
  const path = usePath().replace(/\/+$/, '') || '/';
  const c = useContent();
  const usesBundled = useMemo(() => !isSimulated && (
    SITE_IMAGES.some((id) => isBundledPicture(c.image(id)?.path))
    || (m?.categories ?? []).some((cat) => cat.items.some((i) => isBundledPicture(itemImage(i))))
  ), [c, m]);
  const name = c.text('brand.name');
  const kind = c.text('brand.kind');

  // A display estimate from the engine's own line estimates; checkout shows the engine's quote.
  const estimate = useMemo(() => lines.reduce((n, l) => n + l.display.unitEstimate * l.quantity, 0), [lines]);
  const currency = m?.currency;

  const [cartOpen, setCartOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; name?: string; text?: string } | null>(null);
  const [bump, setBump] = useState(false);
  const toastTimer = useRef(0);

  const openCart = useCallback(() => {
    setToast(null);
    if (location.pathname === '/checkout') { navigate('/cart'); return; } // checkout re-quotes when it opens again
    setCartOpen(true);
  }, []);
  const notifyAdded = useCallback((item: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), name: item });
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);
  const ui = useMemo<Ui>(() => ({ openCart, notifyAdded }), [openCart, notifyAdded]);
  // Demo and preview: the demo back to its fixture, in this browser only. Production folds it away.
  const resetDemo = __RESTAURANT_MODE__ !== 'production' ? () => {
    if (!demo || !confirm('Reset the demo? Orders and changes made in this browser are removed.')) return;
    demo.reset(); cart.clear(); forgetMyOrders(); void menu.load();
    navigate('/');
    document.getElementById('main')?.focus({ preventScroll: true });
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text: 'The demo is reset.' });
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  } : undefined;

  // The order button says hello when something lands in the order.
  const [lastCount, setLastCount] = useState(itemCount);
  if (itemCount !== lastCount) {
    setLastCount(itemCount);
    if (itemCount > lastCount) setBump(true);
  }
  useEffect(() => {
    if (!bump) return;
    const t = window.setTimeout(() => setBump(false), 500);
    return () => window.clearTimeout(t);
  }, [bump]);

  useEffect(() => { setNavOpen(false); setCartOpen(false); }, [path]);
  // Escape closes the phone's menu and hands focus back to its button.
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setNavOpen(false);
      document.querySelector<HTMLElement>('.nav-toggle')?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  const onOrderPage = ORDER_PAGES.includes(path);
  const showBar = itemCount > 0 && !onOrderPage;
  const a = ordering?.business.address;
  const links = c.list('footer.links').map((x) => x.link as { href: string; label?: string } | null).filter((l): l is { href: string; label?: string } => !!l);
  const items = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  const tone = ordering ? statusWords(ordering).tone : null;
  const orderLabel = `Your order${currency ? ` ${price(estimate, currency)}` : ''}, ${items}`;

  const pages = (close?: () => void) => (
    <>
      <MenuLink onClick={close} className={path === '/' ? 'is-here' : undefined}>Menu</MenuLink>
      {NAV.map((n) => <Link key={n.to} to={n.to} aria-current={path === n.to ? 'page' : undefined}>{n.label}</Link>)}
    </>
  );

  return (
    <UiContext.Provider value={ui}>
      <div className={`site${navOpen ? ' nav-open' : ''}`}>
        <a className="skip" href="#main">Skip to content</a>
        <header className="bar">
          <div className="bar-row">
            <Link to="/" className="brand">
              <Mark className="brand-mark" />
              <span className={`brand-name${name.length > 14 ? ' is-long' : ''}`}>{name}</span>
              {kind && <span className="brand-kind">{kind}</span>}
              <span className="sr-only">, home</span>
            </Link>
            <nav aria-label="Main" className="bar-nav">{pages()}</nav>
            {ordering && <div className="bar-status"><StatusLine status={ordering} compact /></div>}
            {/* Phones: the sun alone (its words are one tap away in the menu). */}
            {tone && <span className={`top-lamp ${tone}`} aria-hidden="true" />}
            {!onOrderPage && (itemCount > 0
              ? (
                <button type="button" className={`top-order${bump ? ' bump' : ''}`} onClick={openCart} aria-haspopup="dialog">
                  {/* The name starts with the visible word (WCAG 2.5.3); the rest is for screen readers. */}
                  <span className="top-order-word">Your order</span><span className="sr-only">{`: ${orderLabel}`}</span>
                  {currency && <span className="top-order-total num" aria-hidden="true">{money(estimate, currency)}</span>}
                  <span className="order-count num" aria-hidden="true">{itemCount}</span>
                </button>
              )
              : <MenuLink className="btn btn-primary btn-small bar-start">Order ahead</MenuLink>)}
            <button type="button" className="icon-btn nav-toggle" aria-expanded={navOpen} aria-controls="mobile-nav" aria-label="Menu and pages" onClick={() => setNavOpen((o) => !o)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">{navOpen
                ? <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                : <path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}</svg>
            </button>
          </div>

          {navOpen && (
            <nav id="mobile-nav" className="mobile-nav" aria-label="Pages">
              {ordering && <StatusLine status={ordering} />}
              <div className="mobile-nav-links">{pages(() => setNavOpen(false))}</div>
              {a && <p className="mobile-nav-meta"><WithAddress line1={a.line1} locality={a.locality} />{ordering?.business.phone && <> · <a href={`tel:${ordering.business.phone}`} className="num">{phone(ordering.business.phone)}</a></>}</p>}
            </nav>
          )}
        </header>

        <div className="stage">
          <main id="main" tabIndex={-1} className={showBar ? 'with-bar' : undefined}>{children}</main>

          <footer className="site-footer">
            <div className="footer-row">
              <p className="footer-mark"><Mark />{name}</p>
              <div className="footer-col">
                {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
                <p className="footer-links">
                  {ordering?.business.phone && <a href={`tel:${ordering.business.phone}`} className="num">{phone(ordering.business.phone)}</a>}
                  {links.map((l, i) => <a key={i} href={l.href} rel="noopener">{l.label || l.href.replace(/^(mailto|tel):/, '')}</a>)}
                </p>
              </div>
              <nav className="footer-nav" aria-label="Footer">{pages()}</nav>
            </div>
            <div className="footer-notes">
              {__RESTAURANT_MODE__ !== 'production' && <DemoNotice />}
              {c.text('footer.note') && <p>{c.text('footer.note')}</p>}
              {/* The bundled pictures are AI illustrations. The demo and preview always say so; a live
                  site says so quietly only while it still shows one of them, and the line goes away once
                  the owner has replaced them all with their own photographs. */}
              {isSimulated
                ? <p>The food and room images are AI illustrations made for this demo.</p>
                : usesBundled && <p>Illustrative food pictures made with AI.</p>}
              <p className="footer-tools">
                <Link to="/admin">{__RESTAURANT_MODE__ === 'demo' ? 'Demo dashboard' : 'Restaurant dashboard'}</Link>
                {__RESTAURANT_MODE__ !== 'production' && <button type="button" onClick={resetDemo}>{MODE_NOTICES.demo.reset}</button>}
              </p>
            </div>
          </footer>
        </div>

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

        <div className="toast-region" role="status" aria-live="polite">
          {toast && (
            <div className="toast" key={toast.id}>
              {toast.name ? (
                <>
                  <p><strong>{toast.name}</strong> is in your order.</p>
                  <button type="button" onClick={openCart}>View order</button>
                </>
              ) : <p>{toast.text}</p>}
            </div>
          )}
        </div>

        {showBar && (
          <div className="order-bar">
            <button type="button" className="btn btn-primary" onClick={openCart} aria-haspopup="dialog">
              <span>View order</span>
              {currency && <span className="num">{money(estimate, currency)}</span>}
              <span className="order-count num" aria-label={items}>{itemCount}</span>
            </button>
          </div>
        )}
      </div>
    </UiContext.Provider>
  );
}

function WithAddress({ line1, locality }: { line1?: string; locality?: string }) {
  return <>{line1}{locality ? `, ${locality}` : ''}</>;
}

function CartDrawer({ open, onClose }: { open: boolean; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="drawer" aria-labelledby="cart-title" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      {open && <CartPanel inDrawer onClose={() => ref.current?.close()} />}
    </dialog>
  );
}
