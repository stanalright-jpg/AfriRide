import crypto from 'crypto';

interface PayFastConfig {
  merchantId: string;
  merchantKey: string;
  passphrase: string;
  testMode: boolean;
}

interface PaymentData {
  amount: number;
  itemName: string;
  itemDescription: string;
  userEmail: string;
  userName: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
}

// PayFast configuration
const config: PayFastConfig = {
  merchantId: process.env.PAYFAST_MERCHANT_ID || '10000100',
  merchantKey: process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a',
  passphrase: process.env.PAYFAST_PASSPHRASE || 'jt7NOE43FZPn',
  testMode: true, // Set to false for production
};

export class PayFastService {
  private generateSignature(data: Record<string, any>): string {
    // Remove signature if it exists
    delete data.signature;
    
    // Create parameter string
    const paramString = Object.keys(data)
      .filter(key => data[key] !== '' && data[key] !== null && data[key] !== undefined)
      .sort()
      .map(key => `${key}=${encodeURIComponent(data[key].toString().trim())}`)
      .join('&');
    
    // Add passphrase if in production
    const finalString = config.testMode ? paramString : `${paramString}&passphrase=${encodeURIComponent(config.passphrase)}`;
    
    // Generate MD5 hash
    return crypto.createHash('md5').update(finalString).digest('hex');
  }

  generatePaymentForm(paymentData: PaymentData): string {
    const data = {
      merchant_id: config.merchantId,
      merchant_key: config.merchantKey,
      return_url: paymentData.returnUrl,
      cancel_url: paymentData.cancelUrl,
      notify_url: paymentData.notifyUrl,
      name_first: paymentData.userName.split(' ')[0] || '',
      name_last: paymentData.userName.split(' ').slice(1).join(' ') || '',
      email_address: paymentData.userEmail,
      m_payment_id: `AFR-${Date.now()}`,
      amount: paymentData.amount.toFixed(2),
      item_name: paymentData.itemName,
      item_description: paymentData.itemDescription,
      custom_int1: '', // Can be used for user ID
      custom_str1: '', // Can be used for transaction type
    };

    // Generate signature
    data.signature = this.generateSignature(data);

    const paymentUrl = config.testMode 
      ? 'https://sandbox.payfast.co.za/eng/process'
      : 'https://www.payfast.co.za/eng/process';

    // Generate HTML form
    const formFields = Object.entries(data)
      .map(([key, value]) => `<input type="hidden" name="${key}" value="${value}">`)
      .join('\n');

    return `
      <form action="${paymentUrl}" method="post" id="payfast-form">
        ${formFields}
        <button type="submit" class="payfast-button">
          Pay with PayFast - R${paymentData.amount.toFixed(2)}
        </button>
      </form>
    `;
  }

  validateNotification(postData: Record<string, any>): boolean {
    const receivedSignature = postData.signature;
    const calculatedSignature = this.generateSignature({ ...postData });
    
    return receivedSignature === calculatedSignature;
  }

  // Mobile Money specific methods
  generateMobileMoneyPayment(paymentData: PaymentData & { mobileNumber: string }): any {
    return {
      ...this.generatePaymentForm(paymentData),
      mobileNumber: paymentData.mobileNumber,
      paymentMethod: 'mobile_money',
      instructions: 'You will receive an SMS with payment instructions on your mobile device.',
    };
  }

  // EFT and instant payment methods
  getPaymentMethods(): Array<{ id: string; name: string; description: string }> {
    return [
      {
        id: 'eft',
        name: 'EFT (Electronic Funds Transfer)',
        description: 'Direct bank transfer - takes 1-3 business days'
      },
      {
        id: 'instant_eft',
        name: 'Instant EFT',
        description: 'Instant bank transfer via Capitec, FNB, Nedbank, Standard Bank'
      },
      {
        id: 'credit_card',
        name: 'Credit/Debit Card',
        description: 'Visa, Mastercard - instant processing'
      },
      {
        id: 'mobile_money',
        name: 'Mobile Money',
        description: 'Pay via SMS on your mobile device'
      }
    ];
  }
}

export const payFastService = new PayFastService();