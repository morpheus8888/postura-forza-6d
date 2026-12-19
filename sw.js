// Scope cache cleanup to this Pages project. Activating never reloads a workout.
const prefix = 'forza6d:' + self.registration.scope + ':';
const version = prefix + '18';
const intro = new URL('./tyger-bite.webm', self.registration.scope).href;
const shell = ['./','./index.html','./manifest.json','./tyger-192.png','./tyger-512.png','./apple-touch-icon.png','./tyger-mask.png','./coach-it-v18.json']
  .map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version);
  await cache.addAll(shell.map(url => new Request(url, {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method === 'GET' && request.url === intro){
    event.respondWith((async()=>{
      const cache=await caches.open(version);
      const stored=await cache.match(request);
      if(stored)return stored;
      const response=await fetch(request);
      if(response.status===200)await cache.put(request,response.clone()).catch(()=>{});
      return response;
    })());
    return;
  }
  const url = new URL(request.url);
  if (request.mode === 'navigate') url.search = '';
  if (request.method !== 'GET' || !shell.includes(url.href)) return;
  const key = url.href === shell[1] ? shell[0] : url.href;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    try {
      const response = await fetch(request, {cache:url.href === shell[2] ? 'reload' : 'no-store'});
      if (response.ok) {
        await cache.put(key, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(key)) || response;
    } catch (error) {
      const stored = await cache.match(key);
      if (stored) return stored;
      throw error;
    }
  })());
});

self.addEventListener('notificationclick', event => {
  if (event.notification.tag !== 'tyger-live') return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const app = windows.find(client => client.url.startsWith(self.registration.scope));
    if (app) return app.focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
