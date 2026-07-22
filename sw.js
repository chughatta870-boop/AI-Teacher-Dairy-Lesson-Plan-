const CACHE_NAME = "teacherdiary-v2"; // Version update kar diya
const urlsToCache = [
  "./",
  "./index.html", 
  "./style.css", 
  "./script.js", 
  "./manifest.json",
  "./icon-192.png", 
  "./icon-512.png",
  // Google Font CSS + Font files
  "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap",
  "https://fonts.gstatic.com/s/notonastaliqurdu/v50/UcC73V5bI1mC__iA8X9ZQlXJ.woff2"
];

// 1. INSTALL - Sab files cache karo
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Caching App Shell');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.log('Cache Failed:', err))
  );
  self.skipWaiting(); // Foran activate ho jaye
});

// 2. ACTIVATE - Purana cache saaf karo
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => 
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            console.log('Deleting old cache:', key);
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim(); // Foran control le
});

// 3. FETCH - Smart Caching Strategy
self.addEventListener('fetch', e => {
  // Sirf GET request cache karo
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request)
      .then(cachedResponse => {
        // 1. Agar cache me hai to wahi de do - FAST
        if (cachedResponse) {
          return cachedResponse;
        }

        // 2. Warna network se lao aur cache me save karo
        return fetch(e.request).then(networkResponse => {
          // Sirf 200 wali response cache karo
          if (networkResponse && networkResponse.status === 200) {
            let responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(e.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // 3. Agar offline hain aur kuch nahi mila to index.html de do
          if (e.request.destination === 'document') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
