import type { OrderingStatus } from '@profitstudio/restaurant-engine';
import { timeIn } from '../lib/format';
import { WithNumerals } from './Num';

/**
 * The sun: whether orders are taken right now and how long they take. A warm sun while the
 * bakery takes orders, a grey one when it does not. The engine decides every fact;
 * this only phrases them.
 */
export function statusWords(s: OrderingStatus): { tone: 'open' | 'wait' | 'off'; head: string; detail: string } {
  const tz = s.timeZone;
  const pickup = s.methods.pickup.enabled ? `Pickup in about ${s.methods.pickup.prepMinutes} min` : null;
  const delivery = s.methods.delivery.enabled ? `delivery about ${s.methods.delivery.prepMinutes} min` : null;
  const times = [pickup, delivery].filter(Boolean).join(' · ');
  if (s.mode === 'off') return { tone: 'off', head: 'Online ordering is off', detail: 'Call us, or come by the bakery.' };
  if (s.mode === 'paused') {
    return { tone: 'wait', head: 'Orders paused', detail: `${s.pauseMessage || 'We paused online orders for a moment.'}${s.pauseUntil ? ` Back around ${timeIn(s.pauseUntil, tz)}.` : ''}` };
  }
  if (s.openNow) return { tone: 'open', head: 'Taking orders', detail: `${times}${s.currentWindowEnds ? ` · until ${timeIn(s.currentWindowEnds, tz)}` : ''}` };
  return {
    tone: 'wait', head: 'Closed right now',
    detail: s.nextOpenAt ? `Orders open ${timeIn(s.nextOpenAt, tz, true)}${s.scheduling.daysAhead > 0 || s.scheduling.laterToday ? ' — order ahead now' : ''}` : 'Closed for now',
  };
}

export function StatusLine({ status, compact = false }: { status: OrderingStatus; compact?: boolean }) {
  const w = statusWords(status);
  return (
    <p className={`lamp ${w.tone}${compact ? ' compact' : ''}`} role="status">
      <span className="lamp-light" aria-hidden="true" />
      <span className="lamp-words">
        <strong>{w.head}</strong>
        <span className="lamp-detail"><WithNumerals text={w.detail} /></span>
      </span>
    </p>
  );
}
