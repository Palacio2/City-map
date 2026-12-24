/** The K with the green dot from the site icon (public/favicon.svg). */
export const LogoMark = ({ className = '' }: { readonly className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
    <rect width="64" height="64" rx="14" fill="#111820" />
    <path d="M17 14h8v16l15-16h11L31 34l20 17H39L25 38v13h-8z" fill="#fff" />
    <circle cx="53" cy="53" r="5" fill="#00a881" />
  </svg>
);
