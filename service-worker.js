const CACHE = 'music-tool-v11';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './src/app.js', './src/audio/audioEngine.js', './src/config/instruments.js',
  './src/config/themes.js', './src/offline/offlineStatus.js', './src/player/previewPlayer.js',
  './src/storage/localStore.js', './src/ui/navBar.js', './src/ui/parentModal.js',
  './src/ui/drumIllustration.js', './src/ui/pianoStage.js', './src/ui/kalimbaStage.js',
  './src/styles/base.css', './src/styles/themes.css', './src/styles/instruments.css',
  './src/assets/drums-neon.png', './src/assets/drums-real.png',
  ...['piano-C4', 'piano-F4', 'piano-A4', 'piano-C5', 'piano-F5', 'piano-A5',
    'ref-kick', 'ref-snare', 'ref-hihat', 'ref-crash', 'ref-tom1', 'ref-tom2']
    .map((name) => `./src/assets/sounds/${name}.mp3`),
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(
    ASSETS.map((url) => new Request(url, { cache: 'reload' }))
  )).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('music-tool-') && key !== CACHE).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'GET_VERSION' && event.ports[0]) {
    event.ports[0].postMessage({ version: CACHE.slice('music-tool-v'.length) });
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(event.request)).then((cached) => cached || fetch(event.request)));
});
