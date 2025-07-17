import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY environment variable must be set");
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

interface EmailParams {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    await mailService.send({
      to: params.to,
      from: 'stanalright@gmail.com',
      subject: params.subject,
      text: params.text,
      html: params.html || `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">AfriRide</h1>
            <p style="color: white; margin: 5px 0;">Your trusted ride companion</p>
          </div>
          <div style="padding: 20px; background: white;">
            ${params.text ? params.text.replace(/\n/g, '<br>') : ''}
          </div>
          <div style="background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280;">
            <p>This email was sent from AfriRide - South Africa's premier ride-sharing service</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

// Email templates
export const emailTemplates = {
  rideConfirmation: (riderName: string, driverName: string, pickup: string, dropoff: string, fare: string) => ({
    subject: 'Ride Confirmed - AfriRide',
    text: `Hi ${riderName},\n\nYour ride has been confirmed!\n\nDriver: ${driverName}\nPickup: ${pickup}\nDropoff: ${dropoff}\nFare: R${fare}\n\nYour driver will arrive shortly. Track your ride in the AfriRide app.\n\nSafe travels!\nThe AfriRide Team`,
  }),

  sosAlert: (userName: string, location: string, contactsNotified: number) => ({
    subject: 'EMERGENCY ALERT - AfriRide SOS Activated',
    text: `EMERGENCY ALERT\n\nUser: ${userName}\nLocation: ${location}\nTime: ${new Date().toLocaleString()}\n\nEmergency contacts notified: ${contactsNotified}\n\nImmediate assistance has been requested. Please check on the user's safety.\n\nAfriRide Emergency Response`,
  }),

  walletTopup: (userName: string, amount: string, method: string) => ({
    subject: 'Wallet Top-up Successful - AfriRide',
    text: `Hi ${userName},\n\nYour wallet has been successfully topped up!\n\nAmount: R${amount}\nPayment method: ${method}\nTime: ${new Date().toLocaleString()}\n\nYour new balance is available for rides.\n\nThank you for using AfriRide!\nThe AfriRide Team`,
  }),

  badgeEarned: (driverName: string, badgeType: string, description: string) => ({
    subject: 'Congratulations! New Badge Earned - AfriRide',
    text: `Congratulations ${driverName}!\n\nYou've earned a new badge: ${badgeType}\n\n${description}\n\nKeep up the excellent service!\n\nThe AfriRide Team`,
  }),

  emergencyAlert: (userName: string, serviceType: string, location: string, timestamp: string) => ({
    subject: `🚨 EMERGENCY ALERT - ${userName} has activated emergency services`,
    text: `EMERGENCY ALERT\n\n${userName} has activated emergency services and needs immediate assistance.\n\nEmergency Details:\n• Service Type: ${serviceType}\n• Location: ${location}\n• Time: ${timestamp}\n\nEmergency Numbers (South Africa):\n• Police (SAPS): 10111\n• Medical Emergency: 10177\n• Universal Emergency: 112\n\nStay safe,\nAfriRide Emergency System`,
  }),

  tripSharing: (riderName: string, driverName: string, vehicleInfo: string, trackingUrl: string) => ({
    subject: 'Trip Shared with You - AfriRide',
    text: `${riderName} has shared their current trip with you.\n\nDriver: ${driverName}\nVehicle: ${vehicleInfo}\nTrack the trip: ${trackingUrl}\n\nStay connected for peace of mind.\n\nAfriRide`,
  }),

  driverEarnings: (driverName: string, earnings: string, period: string, bonuses: string) => ({
    subject: `Weekly Earnings Report - AfriRide`,
    text: `Hi ${driverName},\n\nYour earnings for ${period}:\n\nBase Earnings: R${earnings}\nBonuses: R${bonuses}\nTotal: R${(parseFloat(earnings) + parseFloat(bonuses)).toFixed(2)}\n\nKeep up the great work!\n\nThe AfriRide Team`,
  }),

  referralBonus: (driverName: string, referredDriver: string, bonusAmount: string) => ({
    subject: `Referral Bonus Earned - AfriRide`,
    text: `Congratulations ${driverName}!\n\nYou've earned a referral bonus of R${bonusAmount} for referring ${referredDriver} to AfriRide.\n\nThe bonus has been added to your wallet.\n\nThank you for growing the AfriRide community!\n\nThe AfriRide Team`,
  }),
};