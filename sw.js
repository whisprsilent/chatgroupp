const cacheName = 'schoolchat-v1';
const filesToCache = [
'/',
'/schoolchat/index.html',
'/schoolchat/manifest.json',
'/schoolchat/app.js',
'/schoolchat/icon192.png',
'/schoolchat/icon512.png'
];


self.addEventListener('install', e => {
e.waitUntil(caches.open(cacheName).then(cache => cache.addAll(filesToCache)));
});
self.addEventListener('fetch', e => {
e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});


self.addEventListener('activate', e => {
e.waitUntil(
caches.keys().then(keys => Promise.all(keys.map(key => { if(key !== cacheName) return caches.delete(key); })) )
);
});