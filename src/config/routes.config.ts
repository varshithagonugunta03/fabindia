export const ROUTES = {
  home: '/',
  search: '/pages/search',
  cart: '/cart',
} as const;

export const ROUTE_PATTERNS = {
  home: /^https:\/\/(www\.)?fabindia\.com\/?(\?.*)?$/i,
  search: /\/pages\/search\b/i,
  product: /\/products\//i,
  cart: /\/cart\b/i,
  checkout: /\/checkouts\//i,
  googleAuth: /^https:\/\/accounts\.google\.com\//i,
} as const;
