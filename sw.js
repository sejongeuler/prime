// 소인수분해 마스터 — 한 번 연 뒤에는 인터넷이 끊겨도 열리게 하는 파일입니다.
// 게임을 고치면 index.html 만 다시 올리시면 됩니다. 인터넷이 될 때 앱이 저절로 새 내용을 받아 옵니다(이 파일은 그대로 두세요).
const BOX = 'prime-master', FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-48.png', 'icons/apple-touch-icon.png'];
const WAIT = 3000;      // 인터넷이 느리면 이만큼(ms)만 기다리고 저장해 둔 것으로 엽니다

self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(box => box.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const q = e.request, home = self.registration.scope; if (q.method !== 'GET' || !q.url.startsWith(home)) return;
  const key = q.url.split(/[?#]/)[0].replace(/index\.html$/, ''); if (q.mode === 'navigate' && key !== home) return;      // 게임 첫 화면과 그림만 맡습니다
  const fresh = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(BOX)).put(key, r.clone()); return r; });      // 새 내용이 있으면 받아서 저장
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(BOX)).match(key);
    if (!saved) return fresh.catch(() => fetch(key, { cache: 'force-cache' }));      // 저장본이 없으면(같은 계정의 다른 앱이 지울 수 있습니다) 브라우저가 따로 갖고 있는 것으로 엽니다
    return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), new Promise(done => setTimeout(() => done(saved), WAIT))]);
  })());
});
