// Scope cache cleanup to this Pages project. Activating never reloads a workout.
const prefix = 'forza6d:' + self.registration.scope + ':';
const version = prefix + '40';
const intro = new URL('./tyger-bite.webm', self.registration.scope).href;
const shell = ['./','./index.html','./manifest.json','./tyger-192.png','./tyger-512.png','./apple-touch-icon.png','./tyger-mask.png','./coach-it-v39.json']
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

// Serialize updates so a late showNotification cannot outlive a close.
let updates=Promise.resolve();
self.addEventListener('message',event=>{
  const msg=event.data,owner=event.source;
  if(msg?.type!=='tyger-live'||!owner?.id||!owner.url.startsWith(self.registration.scope))return;
  updates=updates.then(async()=>{
    const tag='tyger-live';
    if(!msg.show){
      for(const n of await self.registration.getNotifications({tag}))
        if(n.data?.owner===owner.id||n.data?.id===msg.id)n.close();
      return;
    }
    const options={tag,body:msg.body,icon:'./tyger-192.png',silent:true,requireInteraction:true,
      data:{owner:owner.id,id:msg.id},actions:[
        msg.paused?{action:'resume',title:'Riprendi'}:{action:'pause',title:'Pausa 60 s'},
        msg.muted?{action:'unmute',title:'Attiva voce'}:{action:'mute',title:'Silenzia'}
      ]};
    try{await self.registration.showNotification(msg.title,options)}
    catch{
      delete options.actions;
      delete options.requireInteraction;
      await self.registration.showNotification(msg.title,options);
    }
  }).catch(()=>owner.postMessage({type:'tyger-live',id:msg.id,failed:true}));
  event.waitUntil(updates);
});
self.addEventListener('notificationclick',event=>{
  if(event.notification.tag!=='tyger-live')return;
  const {owner,id}=event.notification.data||{};
  event.waitUntil((async()=>{
    const app=owner&&await self.clients.get(owner);
    if(app&&app.url.startsWith(self.registration.scope)){
      if(event.action){
        app.postMessage({type:'tyger-live',id,action:event.action});
        return;
      }
      event.notification.close();
      return app.focus();
    }
    event.notification.close();
    return self.clients.openWindow(self.registration.scope+(id?'#resume='+encodeURIComponent(id):''));
  })());
});
