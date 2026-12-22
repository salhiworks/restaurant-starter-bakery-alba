#!/usr/bin/env node
// Builds Alba Bakehouse's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_alba_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-alba-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54881';
process.env.RTE_HARNESS_POSTGREST_PORT = '54882';
process.env.RTE_HARNESS_AUTH_PORT = '54883';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@alba-bakehouse.example', password: 'alba-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5630', gatewayPort: 54881, postgrestPort: 54882, authPort: 54883 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Alba Bakehouse', phone: '+18055550163', email: 'hello@alba-bakehouse.example',
      addressLine1: '214 Olive Lane', locality: 'Santa Barbara', region: 'CA', postcode: '93101', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Los_Angeles',
      // Pickup only: ordered ahead for a time this morning or tomorrow morning.
      pickupEnabled: true, pickupPrepMinutes: 10, deliveryEnabled: false,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 2, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 87500, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Mornings only (Alba is "dawn"): closed Monday, the ovens empty by early afternoon.
  await call('restaurant_admin_save_hours', { p_kind: 'opening', p_hours: [2, 3, 4, 5, 6].map((d) => P(d, '06:30', '14:00')).concat([P(7, '07:00', '13:00')]) });
  // Pickups until half an hour before the door closes. Outside these hours the website says when
  // orders open and takes orders ahead for a time the next morning (two days ahead covers Monday).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [2, 3, 4, 5, 6].map((d) => P(d, '06:30', '13:30')).concat([P(7, '07:00', '12:30')]) });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: false }, { code: 'card_in_person', enabled: true, pickup: true, delivery: false }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    'Almond': ['nuts'],
    'Another egg': ['eggs'],
    'Country sourdough': ['gluten'],
    'More feta': ['milk'],
    'Oat': ['gluten'],
    'Seeded rye': ['gluten', 'sesame'],
    'Smoked salmon': ['fish'],
    'Soft egg': ['eggs'],
    'Whole': ['milk'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const milk = await group({ name: 'Milk', min: 1, max: 1, options: [o('Whole', 0, true), o('Oat', 75), o('Almond', 75)] });
  const extras = await group({ name: 'Something extra', description: 'Up to two.', min: 0, max: 2, options: [o('Extra shot', 125), o('Cardamom syrup', 75), o('Orange blossom honey', 50)] });
  const toast = await group({ name: 'The toast', min: 1, max: 1, options: [o('Country sourdough', 0, true), o('Seeded rye'), o('Gluten-free', 150)] });
  const addEggs = await group({ name: 'Add to it', description: 'Up to two.', min: 0, max: 2, options: [o('Another egg', 250), o('Lamb merguez', 450), o('Avocado', 300), o('More feta', 200)] });
  const addToast = await group({ name: 'Add to it', description: 'Up to two.', min: 0, max: 2, options: [o('Soft egg', 250), o('Smoked salmon', 500), o('Avocado', 300)] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const bakes = await cat({ name: 'Today’s bakes', description: 'Out of the oven from half past six. When a tray is gone, it is gone until tomorrow.' });
  const breakfast = await cat({ name: 'Breakfast', description: 'From the kitchen until half past eleven.', windows: [2, 3, 4, 5, 6, 7].map((d) => ({ weekday: d, start: d === 7 ? '07:00' : '06:30', end: '11:30' })) });
  const coffee = await cat({ name: 'Coffee and tea', description: 'Espresso from a small roaster up the coast.' });
  const home = await cat({ name: 'To take home' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  const nuts = ['nuts'];
  await item({ categoryId: bakes, name: 'Morning bun', description: 'Croissant dough rolled with orange zest and cardamom sugar, baked until the edges caramelise.', price: 525, ...A(['gluten', 'milk', 'eggs'], nuts), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakes, name: 'Butter croissant', description: 'Three days from first fold to the oven. Cultured butter, a shattering crust.', price: 475, ...A(['gluten', 'milk', 'eggs'], nuts), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakes, name: 'Za’atar and feta twist', description: 'Puff pastry, sheep’s-milk feta, wild thyme, sumac and toasted sesame.', price: 550, ...A(['gluten', 'milk', 'sesame']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakes, name: 'Cardamom knot', description: 'A soft enriched dough tied around cardamom butter, finished with pearl sugar.', price: 525, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: bakes, name: 'Olive fougasse', description: 'A leaf of olive-oil dough with Castelvetrano and Kalamata olives and rosemary.', price: 850, ...A(['gluten']), dietaryTags: ['vegan'], maxQuantity: 6 });
  await item({ categoryId: bakes, name: 'Country loaf', description: 'Our everyday sourdough: wheat, a little rye, a long cold rise and a dark crust.', variants: [v('Half', 700), v('Whole', 1200)], ...A(['gluten']), dietaryTags: ['vegan'], maxQuantity: 4 });
  await item({ categoryId: bakes, name: 'Fig and walnut loaf', description: 'Black Mission figs, toasted walnuts and a touch of anise in a rye sourdough.', price: 1300, ...A(['gluten', 'nuts']), dietaryTags: ['vegan'], maxQuantity: 4 });
  await item({ categoryId: bakes, name: 'Olive oil cake, slice', description: 'Orange, olive oil and almond flour, with a thin crackled sugar crust.', price: 625, ...A(['eggs', 'nuts', 'gluten']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: bakes, name: 'Spinach and feta pie', description: 'Filo, spinach, dill, scallion and feta, scattered with nigella seeds.', price: 775, ...A(['gluten', 'milk', 'eggs', 'sesame']), dietaryTags: ['vegetarian'], maxQuantity: 8 });

  await item({ categoryId: breakfast, name: 'Shakshuka', description: 'Eggs baked in peppers and tomato with cumin and feta, and a slice of toast for the pan.', price: 1500, groupIds: [toast, addEggs], ...A(['eggs', 'milk', 'gluten']), dietaryTags: ['vegetarian', 'spicy'] });
  await item({ categoryId: breakfast, name: 'Labneh toast', description: 'Thick labneh on sourdough with cucumber, za’atar, mint and green olive oil.', price: 1200, groupIds: [toast, addToast], ...A(['milk', 'gluten', 'sesame']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: breakfast, name: 'Tomato toast', description: 'Grated summer tomato, garlic, olive oil and flaky salt on grilled sourdough.', price: 900, groupIds: [toast], ...A(['gluten']), dietaryTags: ['vegan'] });
  await item({ categoryId: breakfast, name: 'Yogurt, honey and granola', description: 'Strained yogurt, our granola, orange blossom honey and the morning’s fruit.', price: 950, ...A(['milk', 'nuts', 'gluten']), dietaryTags: ['vegetarian'] });

  await item({ categoryId: coffee, name: 'Espresso', price: 375, groupIds: [extras], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: coffee, name: 'Cortado', price: 450, groupIds: [milk, extras], ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: coffee, name: 'Latte', price: 575, groupIds: [milk, extras], ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: coffee, name: 'Fresh mint tea', description: 'A pot of spearmint and green tea, sweetened only if you ask.', price: 450, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: coffee, name: 'Fresh orange juice', variants: [v('Small', 500), v('Large', 750)], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });

  await item({ categoryId: home, name: 'Bakehouse granola, 12 oz', description: 'Oats, almonds, pistachios, sesame, olive oil and honey, baked slowly.', price: 1200, ...A(['gluten', 'nuts', 'sesame']), dietaryTags: ['vegetarian'], maxQuantity: 6 });
  await item({ categoryId: home, name: 'Olive oil, 500 ml', description: 'The oil we bake with, from a small grove inland.', price: 2400, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 4 });

  // This morning the fig loaf and the whole country loaves are gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const whole = adminMenu.categories.flatMap((c) => c.items).find((i) => i.id === ids['Country loaf']).variants.find((x) => x.name === 'Whole');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real bakeries choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: whole.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Fig and walnut loaf'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Butter croissant'], quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+18055550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    carts.push({ fulfillment: { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Fig and walnut loaf'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'delivery' }, lines: [{ itemId: ids['Butter croissant'], quantity: 1 }] }); // no delivery: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, pickup only.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
