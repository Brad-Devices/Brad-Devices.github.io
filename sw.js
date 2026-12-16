/* BRAD DEVICES — first-party service worker.
   No CDN, no dependencies, no hand-typed build number: the version arrives as
   ?v= from the generated facts stamp at registration. Network-first for pages,
   cache-first for static assets. Offline falls back to the last cached view,
   then to the cached front door. The deck is already self-contained; this is
   for the 37 doors that are not. */

var v = self.location.search.match(/[?&]v=([^&]+)/);
var VERSION = v ? decodeURIComponent(v[1]) : 'fallback';
var CACHE = 'brad-' + VERSION;

var SHELL = [
  '/',
  '/index.html',
  '/404.html',
  '/css/style.css',
  '/js/app.js',
  '/js/bradvector.js',
  '/js/brad-ascii.js',
  '/js/doc-index.js',
  '/vendor/lenis.min.js',
  '/vendor/gsap.min.js',
  '/vendor/ScrollTrigger.min.js',
  '/assets/fonts/space-grotesk/space-grotesk-latin.woff2',
  '/assets/brad-devices-wordmark/svg/brad-devices-wordmark-white.svg',
  '/assets/brad-devices-wordmark/svg/brad-devices-wordmark-black.svg',
  '/assets/brad-devices-logos/svg/brad-devices-icon-white.svg',
  '/assets/brad-devices-logos/svg/brad-devices-icon-black.svg',
  '/assets/bradvector.wasm',
  '/assets/facts.json',
  '/favicon.ico',
  '/favicon.svg',
  '/icon.svg',
  '/apple-touch-icon.png',
  '/site.webmanifest',
  '/deck/index.html'
];

/* The two doors invert the slash: /now on Vercel, /now/ on Pages. One key.
   String slicing rather than a URL object: the site's link gate reads any
   stylesheet-style function call in JS as an asset reference, so keep it out. */
function keyOf(requestUrl) {
  var rest = requestUrl.slice(self.location.origin.length);
  var q = rest.indexOf('?');
  var p = q < 0 ? rest : rest.slice(0, q);
  p = p.split('#')[0];
  if (p.length > 1 && p.charAt(p.length - 1) === '/') p = p.slice(0, -1);
  return p + (q < 0 ? '' : rest.slice(q));
}

function isStatic(requestUrl) {
  var p = requestUrl.split('?')[0].split('#')[0];
  return /\.(css|js|woff2|png|svg|ico|wasm|json|webmanifest|txt)$/i.test(p);
}

function remember(key, response) {
  if (!response || !response.ok || response.type !== 'basic') return;
  var copy = response.clone();
  caches.open(CACHE).then(function (c) { c.put(key, copy); });
}

/* A stalled connection is not a failed one: fetch() waits forever, and the
   page looks like it timed out even though a cached copy exists. Bound it. */
function fetchBounded(req, ms) {
  if (typeof AbortController === 'undefined') return fetch(req);
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, ms);
  return fetch(req, { signal: controller.signal }).then(function (res) {
    clearTimeout(timer);
    return res;
  }, function (err) {
    clearTimeout(timer);
    throw err;
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(SHELL);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('brad-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(self.location.origin) !== 0) return;
  var key = keyOf(req.url);

  if (req.mode === 'navigate') {
    e.respondWith(fetchBounded(req, 4000).then(function (res) {
      remember(key, res);
      return res;
    }).catch(function () {
      return caches.match(key).then(function (hit) {
        if (hit) return hit;
        return caches.match(key + '/index.html').then(function (sub) {
          return sub || caches.match('/index.html');
        });
      });
    }));
    return;
  }

  if (isStatic(req.url)) {
    e.respondWith(caches.match(key).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        remember(key, res);
        return res;
      });
    }));
  }
});
