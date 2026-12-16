// "Our bakers' day": the morning, from yesterday's dough to the empty tray, down one line.
// These are words the owner writes; the opening hours themselves come from the engine.
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { MenuLink } from './ui';

function Photo({ img, eager = false }: { img: ImageValue | null; eager?: boolean }) {
  const pic = picture(img);
  if (!img || !pic) return null;
  return (
    <figure className="wide-photo">
      <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1240px) 1180px, 100vw" alt={img.alt} width={img.w} height={img.h} loading={eager ? undefined : 'lazy'} decoding="async" />
    </figure>
  );
}

export function Day() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const steps = c.list('day.steps');
  const prep = ordering?.methods.pickup.enabled ? ordering.methods.pickup.prepMinutes : null;
  return (
    <div className="page-col day">
      <header className="page-head">
        <p className="eyebrow">Our bakers’ day</p>
        <h1 className="display"><WithNumerals text={c.text('day.title')} /></h1>
        {c.text('day.intro') && <p className="lede"><WithNumerals text={c.text('day.intro')} /></p>}
      </header>
      <Photo img={c.image('day.dough')} eager />
      <ol className="timeline" aria-label="From the dough to the shelf">
        {steps.map((n, i) => (
          <li key={i}>
            <p className="tl-time">{n.time ? <WithNumerals text={String(n.time)} /> : null}</p>
            <div>
              <h2 className="tl-title">{String(n.title ?? '')}</h2>
              {n.text ? <p><WithNumerals text={String(n.text)} /></p> : null}
            </div>
          </li>
        ))}
      </ol>
      <Photo img={c.image('day.oven')} />
      <section className="closing" aria-labelledby="close-h">
        <h2 id="close-h" className="h2">Before it is gone.</h2>
        {prep !== null && <p className="lede"><WithNumerals text={`Order ahead and your bag is on the shelf with your name on it, in about ${prep} minutes.`} /></p>}
        <MenuLink className="btn btn-primary btn-lg">See this morning’s shelf</MenuLink>
      </section>
    </div>
  );
}
