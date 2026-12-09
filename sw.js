// Service worker da Minha Estante: funciona offline.
// Ao mudar algum arquivo do app, aumente a versão abaixo para o celular baixar a atualização.
const VERSION = 'estante-v6';
const IMGS = 'estante-capas';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './firebase-config.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== IMGS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Página: tenta a rede primeiro (para pegar atualizações) e cai no cache offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Capas de outros sites: guardadas para aparecer mesmo sem internet.
  if (req.destination === 'image' && url.origin !== self.location.origin) {
    e.respondWith(
      caches.open(IMGS).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      })))
    );
    return;
  }

  // Arquivos do app e fontes do Google: cache primeiro, atualiza em segundo plano.
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return;

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});

// ---------- Lembretes com o app fechado ----------
// Usa Periodic Background Sync (Chrome no Android, com o app instalado).
// O navegador decide quando rodar, em geral cerca de uma vez por dia.
function openDB() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('estante', 2);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
function dbReq(db, store, mode, fn) {
  return new Promise((ok, no) => {
    const t = db.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = () => no(t.error);
  });
}
const metaGet = async (db, k) => ((await dbReq(db, 'meta', 'readonly', (s) => s.get(k))) || {}).data;

async function checkReminders() {
  const db = await openDB();
  const prefs = Object.assign({ stale: true, days: 14, goals: true, push: false, eps: true, streak: true }, (await metaGet(db, 'settings')) || {});
  if (!prefs.push) return;
  const items = (await dbReq(db, 'items', 'readonly', (s) => s.getAll())) || [];
  const sent = (await metaGet(db, 'reminded')) || {};
  const goals = (await metaGet(db, 'goals')) || {};
  const now = Date.now();
  const lim = prefs.days * 864e5;
  let changed = false;

  if (prefs.stale) {
    const stale = items.filter((i) => i.status === 'doing' && now - (i.touched || i.updated || 0) > lim && now - (sent[i.id] || 0) > lim);
    if (stale.length) {
      const t = stale[0];
      const body = stale.length === 1
        ? `Faz mais de ${prefs.days} dias que você não mexe em “${t.title}”.`
        : `“${t.title}” e mais ${stale.length - 1} estão parados há mais de ${prefs.days} dias.`;
      await self.registration.showNotification('Minha Estante', {
        body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'estante-parados', data: { url: './#' + t.cat }
      });
      stale.forEach((i) => { sent[i.id] = now; });
      changed = true;
    }
  }

  if (prefs.goals && now - (sent.__goals || 0) > 7 * 864e5) {
    const d = new Date();
    const y = String(d.getFullYear());
    const g = goals[y] || {};
    const frac = (d - new Date(d.getFullYear(), 0, 1)) / (new Date(d.getFullYear() + 1, 0, 1) - new Date(d.getFullYear(), 0, 1));
    const NAMES = { livros: 'Livros', filmes: 'Filmes', series: 'Séries', jogos: 'Jogos' };
    const done = {};
    for (const i of items) {
      for (const h of i.history || []) if (String(h.done || '').startsWith(y)) done[i.cat] = (done[i.cat] || 0) + 1;
      if (i.status === 'done' && String(i.done || '').startsWith(y)) done[i.cat] = (done[i.cat] || 0) + 1;
    }
    const late = Object.keys(NAMES)
      .filter((k) => +g[k] > 0 && (done[k] || 0) < +g[k] && +g[k] * frac - (done[k] || 0) > 0.5)
      .map((k) => `${NAMES[k]}: faltam ${Math.ceil(+g[k] * frac - (done[k] || 0))} para o ritmo`);
    if (late.length) {
      await self.registration.showNotification('Metas de ' + y, {
        body: late.join(' · '), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'estante-metas', data: { url: './' }
      });
      sent.__goals = now;
      changed = true;
    }
  }

  // Episódios novos das séries (TVmaze)
  if (prefs.eps !== false) {
    const lim = new Date(now - 2 * 864e5).toISOString().slice(0, 10);
    const fresh = [];
    const series = items.filter((x) => x.cat === 'series' && +x.tvid > 0 && (x.status === 'doing' || x.status === 'done')).slice(0, 20);
    for (const i of series) {
      try {
        const r = await fetch(`https://api.tvmaze.com/shows/${encodeURIComponent(i.tvid)}?embed=previousepisode`);
        if (!r.ok) continue;
        const p = ((await r.json())._embedded || {}).previousepisode;
        if (!p || !p.airdate || p.airdate < lim) continue;
        const key = `ep:${i.tvid}:${p.season}x${p.number}`;
        if (sent[key]) continue;
        sent[key] = now;
        changed = true;
        fresh.push({ t: i.title, s: p.season, e: p.number });
      } catch (err) { /* sem internet: tenta na próxima */ }
    }
    if (fresh.length) {
      const f = fresh[0];
      const body = fresh.length === 1
        ? `Saiu T${f.s} E${f.e} de “${f.t}”.`
        : `Saíram episódios de ${fresh.slice(0, 3).map((x) => '“' + x.t + '”').join(', ')}${fresh.length > 3 ? ' e mais' : ''}.`;
      await self.registration.showNotification('Episódio novo', {
        body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'estante-eps', data: { url: './#series' }
      });
    }
  }

  // Sequência de dias: avisa à noite se hoje ainda não teve registro
  if (prefs.streak !== false) {
    const dk = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const days = new Set();
    for (const i of items) {
      for (const e of i.log || []) if (e && e.d) days.add(e.d);
      for (const h of i.history || []) if (h && h.done) days.add(h.done);
      if (i.started) days.add(i.started);
      if (i.status === 'done' && i.done) days.add(i.done);
      if (i.status === 'drop' && i.dropped) days.add(i.dropped);
    }
    const d = new Date();
    const tk = dk(d);
    if (!days.has(tk) && d.getHours() >= 18 && sent.__streak !== tk) {
      let n = 0;
      const c = new Date(d);
      c.setDate(c.getDate() - 1);
      while (days.has(dk(c))) { n++; c.setDate(c.getDate() - 1); }
      if (n >= 2) {
        await self.registration.showNotification('Não perca a sequência', {
          body: `Você está há ${n} dias seguidos registrando na estante. Atualize algo hoje para continuar.`,
          icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'estante-streak', data: { url: './' }
        });
        sent.__streak = tk;
        changed = true;
      }
    }
  }

  if (changed) await dbReq(db, 'meta', 'readwrite', (s) => s.put({ k: 'reminded', data: sent }));
}

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'estante-lembretes') e.waitUntil(checkReminders().catch(() => {}));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          if ('navigate' in c) c.navigate(url).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
