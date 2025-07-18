// Service Worker for AfriRide Push Notifications
const CACHE_NAME = 'afriride-v1';
const urlsToCache = [
  '/',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});

// Push event
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  
  const options = {
    body: data.body,
    icon: data.icon || '/icon-192x192.png',
    badge: '/icon-96x96.png',
    tag: data.tag,
    data: data.data,
    actions: data.actions || [],
    requireInteraction: true,
    vibrate: [200, 100, 200],
    sound: '/notification-sound.mp3'
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action;
  const data = event.notification.data;

  let url = '/';
  
  // Handle different notification actions
  switch (action) {
    case 'view':
      url = data.type === 'ride_request' ? '/ride-requests' : '/active-ride';
      break;
    case 'accept':
      // Handle ride acceptance
      url = '/ride-requests';
      break;
    case 'decline':
      // Handle ride decline
      url = '/driver-dashboard';
      break;
    case 'call':
      // Handle calling driver
      if (data.driverPhone) {
        url = `tel:${data.driverPhone}`;
      }
      break;
    case 'rate':
      url = '/rate-trip';
      break;
    case 'receipt':
      url = '/ride-history';
      break;
    default:
      // Default click behavior
      switch (data?.type) {
        case 'driver_found':
        case 'driver_arrived':
        case 'trip_started':
          url = '/active-ride';
          break;
        case 'trip_completed':
          url = '/ride-history';
          break;
        case 'ride_request':
          url = '/ride-requests';
          break;
        case 'payment_received':
          url = '/driver-earnings';
          break;
        default:
          url = '/';
      }
  }

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(url) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window/tab
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'ride-status-sync') {
    event.waitUntil(syncRideStatus());
  }
});

async function syncRideStatus() {
  try {
    // Sync pending ride status updates when back online
    const pendingUpdates = await getStoredRideUpdates();
    
    for (const update of pendingUpdates) {
      await fetch('/api/rides/' + update.rideId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update.data)
      });
    }
    
    // Clear stored updates after successful sync
    await clearStoredRideUpdates();
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

async function getStoredRideUpdates() {
  // Implementation would depend on IndexedDB or other storage
  return [];
}

async function clearStoredRideUpdates() {
  // Clear stored updates
}