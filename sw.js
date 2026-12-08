const CACHE_NAME = 'book-reader-v2'; // 1. 修改版本名稱，觸發更新
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting(); // 強制跳過等待，立刻取代舊版 Service Worker
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)) // 清理舊版本快取
      )
    )
  );
  self.clients.claim(); // 立即接管所有開啟中的分頁
});

// 改為：網路優先（Network First），失敗時才讀取離線快取（開發與除錯期間最不易卡快取）
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // 請求成功時更新快取
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return response;
      })
      .catch(() => caches.match(event.request)) // 離線或網路失敗時使用快取
  );
});
