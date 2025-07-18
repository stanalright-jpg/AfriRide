// Push Notifications Service for AfriRide
import { apiRequest } from "@/lib/queryClient";

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

class PushNotificationService {
  private registration: ServiceWorkerRegistration | null = null;
  private vapidPublicKey = 'BMqS-M8bV9Q2Y4p9kT7h8z2lP5G6JEQnR9YNx4WvM3A8xQm1Z5K4j7I9bN8D2f3V6';

  async initialize(): Promise<boolean> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push notifications not supported');
      return false;
    }

    try {
      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', this.registration);

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;
      
      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    let permission = Notification.permission;

    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'granted') {
      console.log('Notification permission granted');
      return true;
    } else {
      console.warn('Notification permission denied');
      return false;
    }
  }

  async subscribe(userId: number): Promise<boolean> {
    if (!this.registration) {
      console.error('Service Worker not registered');
      return false;
    }

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
      });

      // Send subscription to backend
      await apiRequest('POST', '/api/notifications/subscribe', {
        userId,
        subscription: subscription.toJSON()
      });

      console.log('Push subscription successful');
      return true;
    } catch (error) {
      console.error('Push subscription failed:', error);
      return false;
    }
  }

  async unsubscribe(userId: number): Promise<boolean> {
    if (!this.registration) return false;

    try {
      const subscription = await this.registration.pushManager.getSubscription();
      if (subscription) {
        await subscription.unsubscribe();
        
        // Notify backend
        await apiRequest('POST', '/api/notifications/unsubscribe', {
          userId,
          endpoint: subscription.endpoint
        });
      }
      return true;
    } catch (error) {
      console.error('Unsubscribe failed:', error);
      return false;
    }
  }

  async showLocalNotification(payload: NotificationPayload): Promise<void> {
    if (!this.registration) return;

    try {
      await this.registration.showNotification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/icon-192x192.png',
        badge: payload.badge || '/icon-96x96.png',
        tag: payload.tag,
        data: payload.data,
        actions: payload.actions,
        requireInteraction: true,
        vibrate: [200, 100, 200]
      });
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
}

export const pushNotificationService = new PushNotificationService();

// Hook for managing push notifications in React components
export function usePushNotifications(userId?: number) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    const initializeNotifications = async () => {
      const supported = await pushNotificationService.initialize();
      setIsSupported(supported);
      
      if (supported) {
        setPermission(Notification.permission);
        
        // Check if already subscribed
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          const subscription = await registration.pushManager.getSubscription();
          setIsSubscribed(!!subscription);
        }
      }
    };

    initializeNotifications();
  }, []);

  const requestPermission = async () => {
    const granted = await pushNotificationService.requestPermission();
    setPermission(Notification.permission);
    return granted;
  };

  const subscribe = async () => {
    if (!userId) return false;
    
    const success = await pushNotificationService.subscribe(userId);
    if (success) {
      setIsSubscribed(true);
    }
    return success;
  };

  const unsubscribe = async () => {
    if (!userId) return false;
    
    const success = await pushNotificationService.unsubscribe(userId);
    if (success) {
      setIsSubscribed(false);
    }
    return success;
  };

  const showNotification = (payload: NotificationPayload) => {
    return pushNotificationService.showLocalNotification(payload);
  };

  return {
    isSupported,
    isSubscribed,
    permission,
    requestPermission,
    subscribe,
    unsubscribe,
    showNotification
  };
}

// Ride-specific notification templates
export const RideNotifications = {
  driverFound: (driverName: string, eta: string): NotificationPayload => ({
    title: "Driver Found!",
    body: `${driverName} is on the way. ETA: ${eta} minutes`,
    icon: "/icon-192x192.png",
    tag: "driver-found",
    data: { type: "driver_found" },
    actions: [
      { action: "view", title: "View Trip" },
      { action: "call", title: "Call Driver" }
    ]
  }),

  driverArrived: (): NotificationPayload => ({
    title: "Driver Arrived",
    body: "Your driver has arrived at the pickup location",
    icon: "/icon-192x192.png",
    tag: "driver-arrived",
    data: { type: "driver_arrived" },
    actions: [
      { action: "view", title: "View Trip" }
    ]
  }),

  tripStarted: (): NotificationPayload => ({
    title: "Trip Started",
    body: "You're on your way! Have a safe journey",
    icon: "/icon-192x192.png",
    tag: "trip-started",
    data: { type: "trip_started" }
  }),

  tripCompleted: (fare: string): NotificationPayload => ({
    title: "Trip Completed",
    body: `Trip completed. Fare: R${fare}. Please rate your experience`,
    icon: "/icon-192x192.png",
    tag: "trip-completed",
    data: { type: "trip_completed" },
    actions: [
      { action: "rate", title: "Rate Trip" },
      { action: "receipt", title: "View Receipt" }
    ]
  }),

  rideRequest: (pickup: string, fare: string): NotificationPayload => ({
    title: "New Ride Request",
    body: `Pickup: ${pickup}. Fare: R${fare}`,
    icon: "/icon-192x192.png",
    tag: "ride-request",
    data: { type: "ride_request" },
    actions: [
      { action: "accept", title: "Accept" },
      { action: "decline", title: "Decline" }
    ]
  }),

  paymentReceived: (amount: string): NotificationPayload => ({
    title: "Payment Received",
    body: `R${amount} has been added to your wallet`,
    icon: "/icon-192x192.png",
    tag: "payment-received",
    data: { type: "payment_received" }
  })
};

// Import missing React hooks
import { useState, useEffect } from 'react';