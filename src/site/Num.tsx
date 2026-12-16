// The site's one typographic rule for figures: every number (prices, times, counts, order codes)
// gets tabular, lining figures, so prices line up down the printed card.
import { Fragment } from 'react';

// A number with its inner separators (12.50, 7:40, 1,200).
const NUMBER = /(\d(?:[\d.,:]*\d)?)/g;

/** Text with its numbers marked for tabular figures. Words stay as they are. */
export function WithNumerals({ text }: { text: string }) {
  const parts = text.split(NUMBER);
  return <>{parts.map((p, i) => (i % 2 ? <span key={i} className="num">{p}</span> : <Fragment key={i}>{p}</Fragment>))}</>;
}
