// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const ALBA_CONTENT = defineSiteContent({
  starterId: 'bakery-alba',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the bakery appears at the top of every page, in the footer and in the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Name', help: 'The big word at the top of every page. One short word reads best.', default: 'Alba', maxLength: 24, required: true },
        { id: 'brand.kind', kind: 'text', label: 'Beside the name', help: 'What you are, in a word or two, like “Bakehouse”.', default: 'Bakehouse', maxLength: 32 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour',
          help: 'Used for what a customer can press (add, order, place order). Its white text must stay readable on it.',
          default: '#b4552d', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#b4552d', '#55622f', '#2f5d7c', '#8a3f5c'],
        },
      ],
    },
    {
      id: 'top',
      label: 'Top of the home page',
      description: 'The headline and the photograph beside it, then this morning’s shelf.',
      fields: [
        { id: 'top.line', kind: 'text', label: 'Headline', help: 'A few words. It is set large, so short reads best.', default: 'Bread at first light.', maxLength: 40, required: true },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'Two or three sentences: what you bake and how people get it.', maxLength: 260,
          default: 'A small Mediterranean bakery on Olive Lane. The ovens go on before four; the door opens at half past six. Order ahead and your bag is waiting on the shelf when you arrive.',
        },
        {
          id: 'top.photo', kind: 'image', label: 'The photograph',
          help: 'Upright, in morning light: your bread where it really sits. It stands beside the headline.',
          minWidth: 1000, aspectRatio: 4 / 5, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'Loaves, an olive fougasse and morning buns on a stone shelf in the first low sun', 1600, 2000),
        },
        { id: 'top.caption', kind: 'text', label: 'Under the photograph', help: 'A small line under the picture, like a caption in a magazine.', default: 'The shelf by the window, a little before seven.', maxLength: 80 },
        { id: 'top.shelf', kind: 'text', label: 'Over the shelf', help: 'The heading over the bakes standing on the shelf.', default: 'This morning’s shelf', maxLength: 40, required: true },
      ],
    },
    {
      id: 'season',
      label: 'Seasonal note',
      description: 'A short note pinned beside the menu card. Switch it off between seasons.',
      visibility: 'season.show',
      fields: [
        { id: 'season.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide it without losing its words.', default: true },
        { id: 'season.title', kind: 'text', label: 'Heading', default: 'Figs are back', maxLength: 40, required: true },
        {
          id: 'season.text', kind: 'longText', label: 'Text', help: 'Two or three sentences.', maxLength: 240,
          default: 'Black Mission figs from a farm in the Santa Ynez Valley, in the walnut loaf and on Saturday’s tart. Until the first rain.',
        },
      ],
    },
    {
      id: 'day',
      label: 'Our bakers’ day',
      description: 'The page about the bakery’s morning, from the first light on to the last tray.',
      fields: [
        { id: 'day.title', kind: 'text', label: 'Heading', default: 'The ovens are on before the birds.', maxLength: 48, required: true },
        {
          id: 'day.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps.', maxLength: 360,
          default: 'Good bread is mostly waiting. The dough was mixed yesterday afternoon and has risen slowly in the cold all night; the morning is for shaping, baking and setting it out while it still crackles.',
        },
        {
          id: 'day.steps', kind: 'list', label: 'The steps', help: 'In order. When, in words (“Before dawn”), a few words, one sentence. Up to six. These are not your opening hours: those come from the dashboard.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'time', kind: 'text', label: 'When', help: 'In words, like “Before dawn” or “Half past six”.', default: '', maxLength: 24 },
            { id: 'title', kind: 'text', label: 'What', default: '', maxLength: 40, required: true },
            { id: 'text', kind: 'longText', label: 'Sentence', default: '', maxLength: 220 },
          ],
          default: [
            { time: 'The afternoon before', title: 'Mixed and folded', text: 'Flour, water, salt and a starter older than the bakery, folded four times and left to rise in the cold overnight.' },
            { time: 'Before dawn', title: 'Shaped by hand', text: 'The dough is divided, weighed and shaped under one lamp while the street is still dark.' },
            { time: 'First light', title: 'Into the stone oven', text: 'Loaves first, at the hottest; the buns and croissants follow as the oven settles.' },
            { time: 'Half past six', title: 'On the shelf', text: 'Everything is set out by the window to cool. Orders placed ahead are bagged and named first.' },
            { time: 'When it is gone', title: 'Gone', text: 'We bake one batch of most things. When a tray is empty, it is empty until tomorrow.' },
          ],
        },
        {
          id: 'day.dough', kind: 'image', label: 'Before dawn', help: 'Wide: the dough, the bench, the early hour.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/dough.jpg', 'Before dawn: sourdough divided into rounds on a floured bench under one lamp', 2000, 1333),
        },
        {
          id: 'day.oven', kind: 'image', label: 'The oven', help: 'Wide: the oven and the first loaves out of it.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/oven.jpg', 'Freshly baked country loaves on a wooden peel in front of the open stone oven', 2000, 1333),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Where you are and what the room is like. Hours come from the dashboard.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'On Olive Lane, early.', maxLength: 48, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Six small tables inside, two more in the courtyard under the bougainvillea. Coffee is poured at the counter; breakfast comes to your table.\n\nOn weekends the line can reach the gate by eight. Order ahead and walk past it: your bag has your name on it.',
        },
        { id: 'visit.directions', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Half a block from State Street. Bike racks by the gate; street parking on Olive Lane.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide: the room, the door, the light.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'The empty café in the morning: white plaster, terracotta tiles, bistro tables and an open arched door', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@alba-bakehouse.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Everything is baked in one kitchen with wheat, nuts, sesame, milk and eggs. Ask us before you order.', maxLength: 140 },
      ],
    },
  ],
});
