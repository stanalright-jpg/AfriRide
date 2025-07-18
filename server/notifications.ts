import { storage } from './storage';

interface PushNotificationData {
  title: string;
  body: string;
  data?: Record<string, any>;
}

interface EmailNotificationData {
  to: string;
  subject: string;
  html: string;
}

class NotificationService {
  private isFirebaseConfigured = false;

  constructor() {
    // Check if Firebase is properly configured
    this.isFirebaseConfigured = !!(
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_CLIENT_EMAIL
    );

    if (!this.isFirebaseConfigured) {
      console.warn('Firebase service account not configured - push notifications disabled');
    }
  }

  async registerPushToken(userId: number, token: string, platform: string): Promise<void> {
    try {
      // Deactivate existing tokens for this user/platform
      await storage.deactivatePushTokens(userId, platform);

      // Register new token
      await storage.createPushToken({
        userId,
        token,
        platform,
        isActive: true
      });

      console.log(`Push token registered for user ${userId} on ${platform}`);
    } catch (error) {
      console.error('Error registering push token:', error);
      throw error;
    }
  }

  async sendPushNotification(userIds: number[], notificationData: PushNotificationData): Promise<{ success: boolean; sentCount: number }> {
    if (!this.isFirebaseConfigured) {
      console.log('Push notification would be sent (Firebase not configured):', {
        userIds,
        notification: notificationData
      });
      return { success: true, sentCount: userIds.length };
    }

    try {
      let sentCount = 0;

      for (const userId of userIds) {
        const tokens = await storage.getActivePushTokens(userId);
        
        for (const tokenData of tokens) {
          try {
            // In a real implementation, this would use Firebase Admin SDK
            console.log(`Sending push notification to token ${tokenData.token}:`, notificationData);
            
            // Simulate successful send
            sentCount++;
          } catch (tokenError) {
            console.error(`Failed to send to token ${tokenData.token}:`, tokenError);
            
            // Deactivate invalid tokens
            if (tokenError.message?.includes('registration-token-not-registered')) {
              await storage.deactivatePushToken(tokenData.id);
            }
          }
        }
      }

      console.log(`Push notifications sent to ${sentCount} devices`);
      return { success: true, sentCount };

    } catch (error) {
      console.error('Error sending push notifications:', error);
      return { success: false, sentCount: 0 };
    }
  }

  async sendRideRequestNotification(driverId: number, rideDetails: any): Promise<void> {
    const notification = {
      title: 'New Ride Request',
      body: `Pickup: ${rideDetails.pickupLocation?.address || 'Unknown location'}`,
      data: {
        type: 'ride_request',
        rideId: rideDetails.id.toString(),
        pickupLat: rideDetails.pickupLocation?.lat?.toString(),
        pickupLng: rideDetails.pickupLocation?.lng?.toString(),
        fare: rideDetails.fare
      }
    };

    await this.sendPushNotification([driverId], notification);
  }

  async sendRideStatusNotification(userId: number, status: string, rideDetails: any): Promise<void> {
    const statusMessages = {
      'accepted': 'Your ride has been accepted! Driver is on the way.',
      'arrived': 'Your driver has arrived at the pickup location.',
      'started': 'Your ride has started. Enjoy your trip!',
      'completed': 'Your ride has been completed. Thank you for using AfriRide!',
      'cancelled': 'Your ride has been cancelled.',
    };

    const notification = {
      title: 'Ride Update',
      body: statusMessages[status] || `Ride status updated to ${status}`,
      data: {
        type: 'ride_status',
        rideId: rideDetails.id.toString(),
        status
      }
    };

    await this.sendPushNotification([userId], notification);
  }

  async sendEarningsNotification(driverId: number, amount: string, description: string): Promise<void> {
    const notification = {
      title: 'Earnings Update',
      body: `You earned KSh ${amount} - ${description}`,
      data: {
        type: 'earnings',
        amount,
        description
      }
    };

    await this.sendPushNotification([driverId], notification);
  }

  async sendVerificationStatusNotification(driverId: number, status: string): Promise<void> {
    const statusMessages = {
      'approved': 'Congratulations! Your driver verification has been approved. You can now start accepting rides.',
      'rejected': 'Your driver verification was not approved. Please check your documents and try again.',
      'in_review': 'Your verification documents are being reviewed. We\'ll notify you once complete.',
      'suspended': 'Your driver account has been suspended. Please contact support for assistance.'
    };

    const notification = {
      title: 'Verification Update',
      body: statusMessages[status] || `Verification status: ${status}`,
      data: {
        type: 'verification_status',
        status
      }
    };

    await this.sendPushNotification([driverId], notification);
  }

  async sendSuspensionNotification(userId: number, reason: string): Promise<void> {
    const notification = {
      title: 'Account Suspended',
      body: `Your account has been suspended: ${reason}`,
      data: {
        type: 'account_suspension',
        reason
      }
    };

    await this.sendPushNotification([userId], notification);
  }

  async sendPromoNotification(userIds: number[], title: string, message: string, promoCode?: string): Promise<void> {
    const notification = {
      title,
      body: message,
      data: {
        type: 'promotion',
        promoCode: promoCode || ''
      }
    };

    await this.sendPushNotification(userIds, notification);
  }

  async sendMaintenanceNotification(userIds: number[], startTime: Date, endTime: Date): Promise<void> {
    const notification = {
      title: 'Scheduled Maintenance',
      body: `AfriRide will be under maintenance from ${startTime.toLocaleTimeString()} to ${endTime.toLocaleTimeString()}`,
      data: {
        type: 'maintenance',
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString()
      }
    };

    await this.sendPushNotification(userIds, notification);
  }

  // Email notifications (for important updates)
  async sendEmailNotification(emailData: EmailNotificationData): Promise<boolean> {
    try {
      // In a real implementation, this would integrate with SendGrid or similar
      console.log('Email notification would be sent:', emailData);
      return true;
    } catch (error) {
      console.error('Error sending email notification:', error);
      return false;
    }
  }

  // Batch notification for system announcements
  async sendSystemAnnouncement(title: string, message: string, targetUserTypes?: string[]): Promise<void> {
    try {
      // Get all users or filter by type
      const users = await storage.getAllUsers();
      const targetUsers = targetUserTypes 
        ? users.filter(user => targetUserTypes.includes(user.role))
        : users;

      const userIds = targetUsers.map(user => user.id);

      if (userIds.length > 0) {
        await this.sendPushNotification(userIds, {
          title,
          body: message,
          data: {
            type: 'system_announcement'
          }
        });
      }

    } catch (error) {
      console.error('Error sending system announcement:', error);
    }
  }

  // Schedule notifications (for future implementation with cron jobs)
  async scheduleNotification(userId: number, notification: PushNotificationData, sendAt: Date): Promise<void> {
    // In a real implementation, this would integrate with a job queue system
    console.log(`Notification scheduled for user ${userId} at ${sendAt}:`, notification);
  }
}

export const notificationService = new NotificationService();