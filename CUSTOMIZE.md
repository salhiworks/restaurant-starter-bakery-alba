# Making Alba Bakehouse yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices, what is sold out, opening and ordering
  hours, closures, payment methods, tax, pausing orders.** The website shows
  them as the dashboard sets them. The small sun in the top bar and the
  "Taking orders" line follow the ordering status. A bake marked sold out
  leaves its tag on the shelf ("Sold out — back tomorrow"); a size marked
  sold out (like the whole country loaf in the demo) can't be chosen in its
  sheet. Delivery is off in the demo; switch it on in the dashboard and the
  checkout and visit page offer it.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **Menu pictures:** add a picture of your own to each item in the Menu
  section.
  - *On the shelf* (the category named in `src/content/site.ts`), a bake
    looks best as a **cut-out**: a PNG with a transparent background, the
    bake alone, square, with its base near the bottom edge. It then stands on
    the ledge and casts its shadow. Upload PNG only for cut-outs: any PNG is
    treated as one. A JPEG or WebP photograph also works; it stands on the
    ledge as a small picture, without the shadow.
  - *On the menu card* (every other category), a pictured item shows a small
    photograph in its row: an ordinary photograph, 4:5 reads best.
- **The Website page** (fields declared in `src/content/schema.ts`; every
  field explains itself under its label):
  - *Name and colour:* the bakery's name, the word beside it ("Bakehouse")
    and the action colour (four choices, each checked against the white text
    it carries).
  - *Top of the home page:* the headline, the welcome text, the photograph
    (upright 4:5, at least 1000 px wide), the caption under it, and the
    heading over the shelf.
  - *Seasonal note:* a short pinned note beside the menu card ("Figs are
    back"); switch it off without losing its words.
  - *Our bakers' day:* heading, introduction, up to six steps (each with a
    "When" in words, like "Before dawn") and two wide pictures (the dough,
    the oven). These are not opening hours: those come from the dashboard.
  - *The visit page:* heading, text, how to get here, and the room.
  - *Footer:* links (email, social) and the small print (the allergy note).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags, the `Bakery` structured data and the preload of the top photograph.
  Search engines and link previews read this file as it is, before any
  published words arrive, so write your own name, street, city, phone and
  email here (the words should match what you publish on the Website page).
- **The link preview:** `public/photos/share.jpg` (1200 × 630).
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  bread and room before you open (`PHOTOS.md` lists each one, where it
  appears and its terms). Until the last one is replaced, the footer of your
  live site carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is Alba's arched doorway with the sun.
- **Which category stands on the shelf:** `src/content/site.ts` names it
  (`Today’s bakes`). If you rename that category in the dashboard, rename it
  here too.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  action colour comes from the dashboard; the rest is set there: limewash
  page, paper card, olive for what is chosen and in focus, the sun's amber
  only for light. Headings are Marcellus, everything else Instrument Sans,
  both self-hosted from Fontsource.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px up
  (the shelf scrolls sideways inside itself on narrow screens, by design),
  and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo bakery

`src/demo/fixture.json` is the demo's menu, settings, hours and ordering
rules: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. The bakery is open
mornings only (Tuesday to Saturday 6:30 AM to 2 PM, Sunday 7 AM to 1 PM,
closed Monday) and takes orders until half an hour before closing, pickup
only, up to two days ahead (so Monday's closure is covered). Its two
sold-out examples (the fig and walnut loaf, and the whole country loaf) are
sold out until turned back on, never until a date, so the demo keeps showing
them. Keep it fictional: no real people, phone numbers or addresses (555-0100
to 555-0199 numbers and `.example` domains are reserved for fiction;
`npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
