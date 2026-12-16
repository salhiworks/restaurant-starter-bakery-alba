// Where and how. The address, phone, today's status, weekly hours and delivery areas are the
// engine's (restaurant settings); only the words around them are content.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { MenuLink } from './ui';
import { WeekHours } from './WeekHours';

export function Visit() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const a = s?.business.address;
  const zones = s?.methods.delivery.enabled ? s.methods.delivery.zones ?? [] : [];
  const room = c.image('visit.image');
  const pic = picture(room);
  return (
    <div className="page-col visit">
      <header className="page-head">
        <p className="eyebrow">Visit</p>
        <h1 className="display">{c.text('visit.title')}</h1>
        {s && <StatusLine status={s} />}
      </header>
      {room && pic && (
        <figure className="wide-photo">
          <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1024px) 70vw, 100vw" alt={room.alt} width={room.w} height={room.h} decoding="async" />
        </figure>
      )}
      <div className="visit-grid">
        <section aria-labelledby="where" className="visit-col">
          <h2 id="where" className="col-head">Where</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 && <>, {a.line2}</>}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a href={`tel:${s.business.phone}`} className="num big-phone">{phone(s.business.phone)}</a>}
          {c.text('visit.directions') && <p className="muted"><WithNumerals text={c.text('visit.directions')} /></p>}
          <WeekHours headClass="col-head" />
        </section>
        <section aria-labelledby="room" className="visit-col">
          <h2 id="room" className="col-head">The room</h2>
          {c.text('visit.body').split(/\n{2,}/).map((p, i) => <p key={i}><WithNumerals text={p} /></p>)}
          {s?.methods.pickup.enabled && <p className="muted"><WithNumerals text={`Orders for pickup are ready in about ${s.methods.pickup.prepMinutes} minutes after we accept them.`} /></p>}
          <MenuLink className="btn btn-primary">Order for pickup</MenuLink>
        </section>
        {s && zones.length > 0 && (
          <section aria-labelledby="delivery" className="visit-col">
            <h2 id="delivery" className="col-head">Delivery</h2>
            {(
                <>
                  <p><WithNumerals text={`About ${s.methods.delivery.prepMinutes} minutes, to these neighborhoods:`} /></p>
                  <ul className="zones">
                    {zones.map((z) => (
                      <li key={z.id}>
                        <span className="zone-name">{z.name}</span>
                        <span className="zone-fee num">{z.fee ? price(z.fee, s.currency) : 'Free'}</span>
                        {z.minimum ? <span className="zone-min">Minimum order <span className="num">{price(z.minimum, s.currency)}</span></span> : null}
                      </li>
                    ))}
                  </ul>
                </>
              )}
          </section>
        )}
      </div>
    </div>
  );
}
