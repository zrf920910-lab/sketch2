/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - PWA 离线缓存 Service Worker
 * AI Smart Stick-Figure Copying & Drawing Training System - Service Worker
 * ============================================================================
 * 符合 PWA (Progressive Web App) 最高标准规范。
 * 核心策略：
 * 1. 安装时预缓存系统首页、核心架构脚本、30大关卡矢量指令与 CSS 样式。
 * 2. 运行时采用 Stale-While-Revalidate 与 Cache-First 混合缓存机制。
 * 3. 保证在无网络断网飞行模式下，用户依然可以打开系统、浏览全部关卡、
 *    自由作画、执行离线 AI 评分并存入本地 IndexedDB，实现彻底的“离线继续练习”。
 */

const CACHE_NAME = 'ai-drawing-pwa-cache-v2.5';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './src/main.js',
  './config/constants.js',
  './config/levels.js',
  './core/EventBus.js',
  './core/State.js',
  './core/App.js',
  './storage/IndexedDBManager.js',
  './storage/LocalStorageManager.js',
  './utils/math.js',
  './utils/color.js',
  './utils/dom.js',
  './canvas/LayerManager.js',
  './canvas/HistoryManager.js',
  './canvas/ViewportController.js',
  './canvas/CanvasEngine.js',
  './tools/ToolManager.js',
  './tools/FreehandTools.js',
  './tools/ShapeTools.js',
  './tools/FillTool.js',
  './tools/ColorPickerTool.js',
  './scoring/Algorithms.js',
  './scoring/RecommendationEngine.js',
  './scoring/ScoringEngine.js',
  './camera/PerspectiveCorrector.js',
  './camera/CameraManager.js',
  './export/ExportManager.js',
  './ui/ThemeController.js',
  './ui/SidebarController.js',
  './ui/ToolbarController.js',
  './ui/ColorPanelController.js',
  './ui/ModalController.js',
  './ui/UIController.js',
  './components/Components.js',
  './workers/ScoringWorker.js',
  './workers/FillWorker.js',
  './pwa/manifest.json'
];

self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] 正在安装并缓存系统全套离线模块...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('[ServiceWorker] 部分资源预缓存未完成，将采用运行时缓存补充:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] 激活完毕，正在清理过期旧缓存...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[ServiceWorker] 删除旧缓存:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // 忽略非 GET 或 chrome-extension 请求
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // 后台异步尝试更新缓存 (Stale-While-Revalidate)
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
          }
        }).catch(() => {/* 离线状态下忽略错误 */});
        return cachedResponse;
      }

      // 缓存未命中时发起网络请求并缓存新资源
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        // 离线断网且无指定缓存时，返回首页离线应用
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
