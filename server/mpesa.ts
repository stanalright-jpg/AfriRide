import { storage } from './storage';

interface STKPushRequest {
  phoneNumber: string;
  amount: number;
  rideId?: number;
  userId: number;
}

interface STKPushResponse {
  success: boolean;
  checkoutRequestId: string;
  message: string;
}

interface CallbackData {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{
          Name: string;
          Value: string | number;
        }>;
      };
    };
  };
}

class MpesaService {
  private readonly shortcode = process.env.MPESA_SHORTCODE || "174379";
  private readonly passkey = process.env.MPESA_PASSKEY || "demo_passkey";
  private readonly consumerKey = process.env.MPESA_CONSUMER_KEY || "demo_key";
  private readonly consumerSecret = process.env.MPESA_CONSUMER_SECRET || "demo_secret";
  private readonly callbackUrl = process.env.MPESA_CALLBACK_URL || "https://afriride.online/api/mpesa/callback";

  private getTimestamp(): string {
    const now = new Date();
    return now.getFullYear().toString() +
           (now.getMonth() + 1).toString().padStart(2, '0') +
           now.getDate().toString().padStart(2, '0') +
           now.getHours().toString().padStart(2, '0') +
           now.getMinutes().toString().padStart(2, '0') +
           now.getSeconds().toString().padStart(2, '0');
  }

  private generatePassword(): string {
    const timestamp = this.getTimestamp();
    const dataToEncode = this.shortcode + this.passkey + timestamp;
    return Buffer.from(dataToEncode).toString('base64');
  }

  private async getAccessToken(): Promise<string> {
    // In a real implementation, this would make an API call to Safaricom
    // For demo purposes, we'll return a mock token
    return "demo_access_token_" + Date.now();
  }

  private formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Handle different phone number formats
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    } else if (cleaned.startsWith('254')) {
      // Already in correct format
    } else if (cleaned.startsWith('+254')) {
      cleaned = cleaned.substring(1);
    } else {
      // Assume it's a Kenyan number without country code
      cleaned = '254' + cleaned;
    }
    
    return cleaned;
  }

  async initiateSTKPush(phoneNumber: string, amount: number, rideId?: number, userId?: number): Promise<STKPushResponse> {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      const timestamp = this.getTimestamp();
      const password = this.generatePassword();
      const accessToken = await this.getAccessToken();

      // For demo purposes, we'll simulate the STK push
      console.log(`M-Pesa STK Push initiated:`, {
        phone: formattedPhone,
        amount,
        rideId,
        userId,
        timestamp
      });

      // Generate a unique checkout request ID
      const checkoutRequestId = `ws_CO_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

      // Store the transaction in our database
      if (userId) {
        await storage.createMpesaTransaction({
          userId,
          rideId,
          phoneNumber: formattedPhone,
          amount: amount.toString(),
          checkoutRequestId,
          merchantRequestId: `merchant_${Date.now()}`,
          status: 'pending',
          resultCode: null,
          resultDesc: null,
          mpesaReceiptNumber: null,
          transactionDate: null
        });
      }

      // In a real implementation, this would make an API call to Safaricom
      // For demo, we'll simulate success
      return {
        success: true,
        checkoutRequestId,
        message: 'STK push sent successfully. Please check your phone and enter your M-Pesa PIN.'
      };

    } catch (error) {
      console.error('M-Pesa STK Push error:', error);
      return {
        success: false,
        checkoutRequestId: '',
        message: 'Failed to initiate payment. Please try again.'
      };
    }
  }

  async handleCallback(callbackData: CallbackData): Promise<void> {
    try {
      const callback = callbackData.Body.stkCallback;
      const checkoutRequestId = callback.CheckoutRequestID;
      const resultCode = callback.ResultCode;
      const resultDesc = callback.ResultDesc;

      console.log('M-Pesa callback received:', {
        checkoutRequestId,
        resultCode,
        resultDesc
      });

      // Update transaction status
      const updates: any = {
        status: resultCode === 0 ? 'completed' : 'failed',
        resultCode,
        resultDesc,
        transactionDate: new Date()
      };

      // If payment was successful, extract additional details
      if (resultCode === 0 && callback.CallbackMetadata) {
        const metadata = callback.CallbackMetadata.Item;
        
        const receiptNumber = metadata.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
        const transactionDate = metadata.find(item => item.Name === 'TransactionDate')?.Value;
        const phoneNumber = metadata.find(item => item.Name === 'PhoneNumber')?.Value;

        if (receiptNumber) updates.mpesaReceiptNumber = receiptNumber.toString();
        if (transactionDate) updates.transactionDate = new Date(parseInt(transactionDate.toString()));
        if (phoneNumber) updates.phoneNumber = phoneNumber.toString();
      }

      await storage.updateMpesaTransaction(checkoutRequestId, updates);

      console.log('M-Pesa transaction updated successfully');

    } catch (error) {
      console.error('M-Pesa callback processing error:', error);
    }
  }

  async queryTransactionStatus(checkoutRequestId: string): Promise<any> {
    // In a real implementation, this would query Safaricom for transaction status
    // For demo purposes, we'll return the status from our database
    const transaction = await storage.getMpesaTransactionByCheckoutId(checkoutRequestId);
    
    if (!transaction) {
      return {
        success: false,
        message: 'Transaction not found'
      };
    }

    return {
      success: true,
      status: transaction.status,
      resultCode: transaction.resultCode,
      resultDesc: transaction.resultDesc,
      mpesaReceiptNumber: transaction.mpesaReceiptNumber,
      transactionDate: transaction.transactionDate
    };
  }

  // For demo purposes - simulate a successful payment after delay
  async simulatePaymentSuccess(checkoutRequestId: string, delayMs: number = 30000): Promise<void> {
    setTimeout(async () => {
      try {
        console.log(`Simulating successful payment for ${checkoutRequestId}`);
        
        await storage.updateMpesaTransaction(checkoutRequestId, {
          status: 'completed',
          resultCode: 0,
          resultDesc: 'The service request is processed successfully.',
          mpesaReceiptNumber: `MP${Date.now()}`,
          transactionDate: new Date()
        });

        console.log('Simulated payment completed successfully');
      } catch (error) {
        console.error('Error simulating payment success:', error);
      }
    }, delayMs);
  }
}

export const mpesaService = new MpesaService();