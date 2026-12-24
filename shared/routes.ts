/** The only list of page addresses. The site and the payment function (return links from Stripe) import it. */
export const ROUTES = {
  home: '/',
  map: '/map',
  city: '/city',
  about: '/about',
  contacts: '/contacts',
  faq: '/faq',
  terms: '/terms',
  privacy: '/privacy',
  subscription: '/subscription',
  payment: '/payment',
  paymentSuccess: '/payment-success',
  login: '/login',
  register: '/register',
  registerSuccess: '/register-success',
  forgotPassword: '/forgot-password',
  resetPassword: '/auth/reset-password',
  authCallback: '/auth/callback',
  profile: '/profile',
  changePassword: '/profile/password',
  stats: '/profile/stats',
  comparison: '/profile/stats/compare',
  favorites: '/favorites',
  admin: '/admin',
} as const;

/** Address of a city map, optionally with one district opened. */
export const mapPath = (country: string, city: string, district?: string) =>
  `${ROUTES.map}/${encodeURIComponent(country)}/${encodeURIComponent(city)}${district ? `?district=${encodeURIComponent(district)}` : ''}`;
