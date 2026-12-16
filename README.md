# Alba Bakehouse — Morning paper

**Live demo:** https://restaurant-demo-bakery-alba.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a small neighbourhood bakery, built on the Profit
Studio Restaurant & Ordering Engine. The site is the bakery's window at first
light: limewashed walls, olive and terracotta, and one stone shelf where each
of the morning's bakes stands in the low sun with its long shadow and a paper
price tag. When a tray is gone, its tag stays on the shelf ("Sold out — back
tomorrow"). Breakfast, coffee and things to take home are printed on a paper
menu card beside it. Ordering ahead for pickup, checkout, tracking, the
bakers' day and the restaurant's dashboard are included.

Alba Bakehouse is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5630 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
