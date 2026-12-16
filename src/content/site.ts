// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, hours and ordering rules come
// from the engine. Fictional business.
export const site = {
  starterId: 'bakery-alba',
  locale: 'en-US',
  /** The engine's menu category set out on the home page's shelf, each bake standing in the morning light. Every other category is printed on the menu card. */
  shelfCategory: 'Today’s bakes',
} as const;
