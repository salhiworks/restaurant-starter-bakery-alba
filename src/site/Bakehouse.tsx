// The home page. The headline and the morning photograph, then this morning's shelf: every
// bake from the engine stands on a stone ledge in the low sun, casting its long shadow to the
// right. A bake that has sold out leaves only its tag. Below the shelf, the rest of the menu is
// a printed card. Every name, price, option, allergen and "sold out" comes from the engine.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';

/** How wide the opening photograph is drawn. index.html's preload repeats it. */
const HERO_SIZES = '(min-width: 1024px) 44vw, 100vw';
const isShelf = (c: MenuCategory) => c.name === site.shelfCategory;

export function Bakehouse() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const ready = !!(m && ordering);
  const hero = c.image('top.photo');
  const pic = picture(hero);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  const shelf = m?.categories.find(isShelf) ?? null;
  const card = (m?.categories ?? []).filter((cat) => !isShelf(cat));

  return (
    <>
      <section className="opening" aria-labelledby="opening-h">
        <div className="opening-text">
          <h1 id="opening-h" className="display"><WithNumerals text={c.text('top.line')} /></h1>
          {c.text('top.intro') && <p className="lede"><WithNumerals text={c.text('top.intro')} /></p>}
          {ordering && <StatusLine status={ordering} />}
          <div className="opening-actions">
            <MenuLink className="btn btn-primary btn-lg">Order ahead</MenuLink>
            <Link to="/our-day" className="text-link">Our bakers’ day</Link>
          </div>
        </div>
        {hero && pic && (
          <figure className="opening-photo">
            <div className="opening-frame">
              <picture>
                {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
                <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={hero.alt} width={hero.w} height={hero.h} fetchPriority="high" />
              </picture>
            </div>
            {c.text('top.caption') && <figcaption><WithNumerals text={c.text('top.caption')} /></figcaption>}
          </figure>
        )}
      </section>

      <section id="menu" className="menu" aria-labelledby="menu-h">
        {status === 'loading' && !m && <p role="status" className="menu-state">Setting out the shelf…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            {m.categories.length > 1 && <Rail categories={m.categories} />}
            {shelf && <Shelf category={shelf} menu={m} onChoose={setOpen} />}
            {!shelf && <h2 id="menu-h" className="h2 card-heading" tabIndex={-1}>The menu</h2>}
            {card.length > 0 && <MenuCard categories={card} menu={m} onChoose={setOpen} />}
          </>
        )}
      </section>

      <DayBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

/** The bakes on the ledge. Each is one button: it opens the bake's sheet, where it is added. */
function Shelf({ category, menu: m, onChoose }: { category: MenuCategory; menu: MenuData; onChoose(item: MenuItem): void }) {
  const c = useContent();
  return (
    <section id={`cat-${category.id}`} className="shelf-sec" aria-labelledby="menu-h">
      <div className="shelf-wall">
        <header className="shelf-head">
          <h2 id="menu-h" className="h2" tabIndex={-1}>{c.text('top.shelf')}</h2>
          {/* The category's own heading, for the section links; the shelf's heading names it on screen. */}
          <h3 id={`h-${category.id}`} className="sr-only" tabIndex={-1}>{category.name}</h3>
          <p className="shelf-note">{category.description || 'Baked once, this morning. When a tray is empty, it is empty until tomorrow.'}</p>
        </header>
        <ul className="shelf" aria-label={category.name}>
          {category.items.map((item) => <Bake key={item.id} item={item} menu={m} onChoose={() => onChoose(item)} />)}
        </ul>
      </div>
    </section>
  );
}

function fromPrice(item: MenuItem, m: MenuData): string {
  if (item.price !== null) return price(item.price, m.currency);
  const open = item.variants.filter((v) => v.available);
  const low = Math.min(...(open.length ? open : item.variants).map((v) => v.price));
  return `from ${price(low, m.currency)}`;
}

function Bake({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  const cut = !!path && /\.png$/.test(path);
  if (!item.available) {
    // Sold out: the place on the ledge is empty; only the tag is left.
    return (
      <li className="bake is-gone">
        <span className="bake-stand" aria-hidden="true" />
        <p className="tag">
          <span className="tag-name">{item.name}</span>
          <span className="tag-gone">Sold out — back tomorrow</span>
        </p>
      </li>
    );
  }
  return (
    <li className={`bake${cut ? ' is-cut' : ''}`}>
      <span className="bake-stand" aria-hidden="true">
        {pic && (
          <>
            {cut && <span className="bake-shade"><img className="bake-shadow" src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1024px) 190px, 140px" alt="" loading="lazy" decoding="async" width={960} height={960} /></span>}
            <img className="bake-img" src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1024px) 190px, 140px" alt="" loading="lazy" decoding="async" width={960} height={960} />
          </>
        )}
      </span>
      <h4 className="tag">
        <button type="button" className="pick" onClick={onChoose}>
          <span className="tag-name">{item.name}</span>
          <span className="tag-price num">{fromPrice(item, m)}</span>
          <span className="sr-only">, {item.variants.length || item.modifierGroups.length ? 'choose and add to your order' : 'add to your order'}</span>
        </button>
      </h4>
      <Marks item={item} />
    </li>
  );
}

/** The sections, as a strip that stays under the bar. */
function Rail({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.rail')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the rail scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 16), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="rail" aria-label="Menu sections">
      <div className="rail-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** "Until 11:30 AM": when a category stops being served, from the engine's windows (local times). */
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const fmt = (hm: string) => {
    const [h, min] = hm.split(':').map(Number);
    const t = new Date(Date.UTC(2000, 0, 1, h, min));
    return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: min ? '2-digit' : undefined, timeZone: 'UTC' });
  };
  const ends = [...new Set(c.windows.map((w) => w.end))];
  return ends.length === 1 ? `Until ${fmt(ends[0])}` : null;
}

/** The rest of the menu, set like the printed card on the counter: two columns on a wide screen. */
function MenuCard({ categories, menu: m, onChoose }: { categories: MenuCategory[]; menu: MenuData; onChoose(item: MenuItem): void }) {
  const c = useContent();
  const season = c.on('season.show') && c.text('season.title');
  return (
    <div className="card-wrap">
      <div className="card">
        {categories.map((cat) => (
          <section key={cat.id} id={`cat-${cat.id}`} className="card-sec" aria-labelledby={`h-${cat.id}`}>
            <header className="card-head">
              <h3 id={`h-${cat.id}`} className="card-cat" tabIndex={-1}>{cat.name}</h3>
              {servedWhen(cat) && <p className="card-when"><WithNumerals text={servedWhen(cat) ?? ''} /></p>}
            </header>
            {cat.description && <p className="card-desc"><WithNumerals text={cat.description} /></p>}
            <ul className="card-items">
              {cat.items.map((item) => <CardRow key={item.id} item={item} menu={m} onChoose={() => onChoose(item)} />)}
            </ul>
          </section>
        ))}
      </div>
      {season && (
        <aside className="season" aria-labelledby="season-h">
          <p className="eyebrow">This season</p>
          <h3 id="season-h" className="season-title">{c.text('season.title')}</h3>
          {c.text('season.text') && <p><WithNumerals text={c.text('season.text')} /></p>}
        </aside>
      )}
    </div>
  );
}

function Prices({ item, menu: m }: { item: MenuItem; menu: MenuData }) {
  if (item.price !== null) return <span className="card-price num">{price(item.price, m.currency)}</span>;
  return (
    <span className="card-price">
      {item.variants.map((v, i) => (
        <span key={v.id} className={v.available ? undefined : 'is-gone'}>
          {i > 0 && <span className="sep" aria-hidden="true"> / </span>}
          <span className="pr-size">{v.name}</span> <span className="num">{price(v.price, m.currency)}</span>{!v.available && <span className="pr-note"> sold out</span>}
        </span>
      ))}
    </span>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function CardRow({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const path = itemImage(item);
  const pic = path && !/\.png$/.test(path) ? picture({ path }) : null;
  return (
    <li className={`card-row${item.available ? '' : ' is-out'}${pic ? ' has-photo' : ''}`}>
      <div className="card-line">
        <h4 className="card-name">
          <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
            {item.name}<span className="sr-only">{item.available ? ', choose and add to your order' : ', sold out'}</span>
          </button>
        </h4>
        <span className="leader" aria-hidden="true" />
        {item.available ? <Prices item={item} menu={m} /> : <span className="sold">Sold out</span>}
      </div>
      {item.description && <p className="card-text">{item.description}</p>}
      <Marks item={item} />
      {pic && <img className="card-photo" src={pic.src} srcSet={pic.srcSet} sizes="120px" alt="" loading="lazy" decoding="async" width={1200} height={1500} />}
    </li>
  );
}

function DayBand() {
  const c = useContent();
  const dough = c.image('day.dough');
  const pic = picture(dough);
  const steps = useMemo(() => c.list('day.steps').slice(0, 3), [c]);
  return (
    <section className="band" aria-labelledby="band-h">
      {dough && pic && (
        <figure className="band-photo">
          <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1024px) 55vw, 100vw" alt={dough.alt} width={dough.w} height={dough.h} loading="lazy" decoding="async" />
        </figure>
      )}
      <div className="band-text">
        <p className="eyebrow">Our bakers’ day</p>
        <h2 id="band-h" className="h2"><WithNumerals text={c.text('day.title')} /></h2>
        <ol className="band-steps">
          {steps.map((s, i) => <li key={i}><span className="band-when">{String(s.time ?? '')}</span> {String(s.title ?? '')}</li>)}
        </ol>
        <Link to="/our-day" className="text-link">The whole morning</Link>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="visit-strip" aria-labelledby="vs-h">
      <div className="vs-text">
        <p className="eyebrow">Visit</p>
        <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
        {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
        {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
        <Link to="/visit" className="text-link">Hours and directions</Link>
      </div>
      {room && pic && (
        <figure className="vs-photo">
          <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1024px) 50vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
        </figure>
      )}
    </section>
  );
}
