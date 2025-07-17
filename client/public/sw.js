const CACHE_NAME = 'afriride-v1.0.0';
const STATIC_CACHE = 'afriride-static-v1.0.0';
const DYNAMIC_CACHE = 'afriride-dynamic-v1.0.0';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/assets/index.css',
  '/assets/index.js',
  '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png',
  '/manifest.json'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .catch((error) => {
        console.error('Service Worker: Error caching static assets', error);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log('Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.open(DYNAMIC_CACHE).then((cache) => {
        return fetch(request).then((response) => {
          // Cache successful API responses for offline access
          if (response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => {
          // Return cached response if network fails
          return cache.match(request);
        });
      })
    );
    return;
  }

  // Handle static assets
  if (request.method === 'GET') {
    event.respondWith(
      caches.match(request).then((response) => {
        if (response) {
          return response;
        }

        return fetch(request).then((response) => {
          // Cache new assets dynamically
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        }).catch(() => {
          // Offline fallback for navigation requests
          if (request.destination === 'document') {
            return caches.match('/index.html');
          }
        });
      })
    );
  }
});

// Background sync for ride requests
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered');
  
  if (event.tag === 'ride-request-sync') {
    event.waitUntil(
      // Handle offline ride requests when back online
      handleOfflineRideRequests()
    );
  }
});

// Push notifications for ride updates
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'You have a new ride update!',
    icon: '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png',
    badge: '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'view',
        title: 'View Ride',
        icon: '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('AfriRide', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/active-ride')
    );
  }
});

// Handle offline ride requests
async function handleOfflineRideRequests() {
  try {
    // Get pending ride requests from IndexedDB
    const pendingRequests = await getOfflineRideRequests();
    
    for (const request of pendingRequests) {
      try {
        const response = await fetch('/api/rides', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(request.data)
        });

        if (response.ok) {
          // Remove successful request from offline storage
          await removeOfflineRideRequest(request.id);
          
          // Show success notification
          self.registration.showNotification('AfriRide', {
            body: 'Your ride request has been submitted!',
            icon: '/assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png'
          });
        }
      } catch (error) {
        console.error('Failed to sync ride request:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// IndexedDB helpers for offline storage
async function getOfflineRideRequests() {
  // Implementation would use IndexedDB to store offline requests
  return [];
}

async function removeOfflineRideRequest(id) {
  // Implementation would remove from IndexedDB
  console.log('Removing offline request:', id);
}

// Location tracking for drivers
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'UPDATE_LOCATION') {
    // Handle driver location updates in background
    updateDriverLocation(event.data.location);
  }
});

async function updateDriverLocation(location) {
  try {
    await fetch('/api/drivers/location', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(location)
    });
  } catch (error) {
    console.log('Location update failed, will retry when online');
  }
}