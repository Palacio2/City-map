/*
 * Runs before the first paint: the saved theme must not flash, and the texts, fonts and page code
 * start to download together with the application instead of after it.
 * Kept outside the bundle because the security headers forbid inline scripts.
 */
(function () {
  var root = document.documentElement;
  var read = function (key) { try { return localStorage.getItem(key); } catch { return null; } };

  var theme = read('theme') === 'dark' ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');

  // The same order as in src/shared/i18n/i18n.ts.
  var cookie = /(?:^|; )i18next=([^;]+)/.exec(document.cookie);
  var wanted = [read('i18nextLng'), cookie && cookie[1]].concat(navigator.languages || navigator.language);
  var language = 'en';
  for (var index = 0; index < wanted.length; index++) {
    var code = String(wanted[index] || '').slice(0, 2).toLowerCase();
    if (code === 'uk' || code === 'pl' || code === 'en') { language = code; break; }
  }
  root.lang = language;

  var preload = function (attributes) {
    var link = document.createElement('link');
    for (var name in attributes) link.setAttribute(name, attributes[name]);
    document.head.appendChild(link);
  };
  // Written by scripts/vite-first-screen.ts; absent on the development server.
  var data = document.getElementById('first-screen');
  var files = data && JSON.parse(data.textContent);
  // Exactly the address from src/shared/i18n/i18n.ts, or the texts would be downloaded twice.
  preload({ rel: 'preload', as: 'fetch', href: '/locales/' + language + '.json' + (files ? '?v=' + files.locales : ''), crossorigin: 'anonymous' });
  if (!files) return;
  files.fonts[language].forEach(function (href) { preload({ rel: 'preload', as: 'font', type: 'font/woff2', href: href, crossorigin: 'anonymous' }); });
  if (/^\/($|city\/|map\/)/.test(location.pathname)) {
    files.map.forEach(function (href) { preload({ rel: 'modulepreload', href: href, crossorigin: '' }); });
  }
})();
