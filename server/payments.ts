import { Request, Response } from 'express';

// South African payment providers
interface PaymentProvider {
  id: string;
  name: string;
  type: 'instant_eft' | 'card' | 'qr' | 'wallet' | 'cash';
  enabled: boolean;
  testMode: boolean;
}

// Country-specific payment providers
export const PAYMENT_PROVIDERS_BY_COUNTRY = {
  'ZA': [ // South Africa
    { id: 'ozow', name: 'Ozow Instant EFT', type: 'instant_eft', enabled: true, testMode: true, currencies: ['ZAR'] },
    { id: 'payfast', name: 'PayFast', type: 'card', enabled: true, testMode: true, currencies: ['ZAR'] },
    { id: 'stitch', name: 'Stitch Pay', type: 'instant_eft', enabled: true, testMode: true, currencies: ['ZAR'] },
    { id: 'snapscan', name: 'SnapScan QR', type: 'qr', enabled: true, testMode: true, currencies: ['ZAR'] },
    { id: 'peach', name: 'Peach Payments', type: 'card', enabled: true, testMode: true, currencies: ['ZAR'] },
    { id: 'wallet', name: 'AfriRide Wallet', type: 'wallet', enabled: true, testMode: false, currencies: ['ZAR'] },
    { id: 'cash', name: 'Cash Payment', type: 'cash', enabled: true, testMode: false, currencies: ['ZAR'] }
  ],
  'KE': [ // Kenya
    { id: 'mpesa', name: 'M-Pesa', type: 'mobile_money', enabled: true, testMode: true, currencies: ['KES'] },
    { id: 'paypal', name: 'PayPal', type: 'card', enabled: true, testMode: true, currencies: ['KES'] },
    { id: 'flutterwave', name: 'Flutterwave', type: 'card', enabled: true, testMode: true, currencies: ['KES'] },
    { id: 'wallet', name: 'AfriRide Wallet', type: 'wallet', enabled: true, testMode: false, currencies: ['KES'] },
    { id: 'cash', name: 'Cash Payment', type: 'cash', enabled: true, testMode: false, currencies: ['KES'] }
  ],
  'NG': [ // Nigeria
    { id: 'paystack', name: 'Paystack', type: 'card', enabled: true, testMode: true, currencies: ['NGN'] },
    { id: 'flutterwave', name: 'Flutterwave', type: 'card', enabled: true, testMode: true, currencies: ['NGN'] },
    { id: 'interswitch', name: 'Interswitch', type: 'card', enabled: true, testMode: true, currencies: ['NGN'] },
    { id: 'wallet', name: 'AfriRide Wallet', type: 'wallet', enabled: true, testMode: false, currencies: ['NGN'] },
    { id: 'cash', name: 'Cash Payment', type: 'cash', enabled: true, testMode: false, currencies: ['NGN'] }
  ]
};

// Legacy South African providers (for backward compatibility)
export const SA_PAYMENT_PROVIDERS = PAYMENT_PROVIDERS_BY_COUNTRY['ZA'];

// Ozow integration
export class OzowPayment {
  private apiKey: string;
  private siteCode: string;
  private privateKey: string;
  private testMode: boolean;

  constructor() {
    this.apiKey = process.env.OZOW_API_KEY || 'test_key';
    this.siteCode = process.env.OZOW_SITE_CODE || 'AFRI001';
    this.privateKey = process.env.OZOW_PRIVATE_KEY || 'test_private_key';
    this.testMode = process.env.NODE_ENV !== 'production';
  }

  async initiatePayment(amount: number, reference: string, customerEmail: string) {
    // Simulate Ozow payment initiation
    const paymentData = {
      siteCode: this.siteCode,
      countryCode: 'ZA',
      currencyCode: 'ZAR',
      amount: amount * 100, // Convert to cents
      transactionReference: reference,
      bankReference: `AFRI-${reference}`,
      cancelUrl: `${process.env.BASE_URL}/payment/cancel`,
      errorUrl: `${process.env.BASE_URL}/payment/error`,
      successUrl: `${process.env.BASE_URL}/payment/success`,
      notifyUrl: `${process.env.BASE_URL}/api/payment/ozow/notify`,
      customer: customerEmail,
      optional1: 'ride_payment',
      optional2: reference,
      optional3: '',
      optional4: '',
      optional5: ''
    };

    if (this.testMode) {
      // Return simulated success for testing
      return {
        success: true,
        paymentUrl: `https://pay.ozow.com/simulate?ref=${reference}`,
        reference: reference,
        status: 'pending'
      };
    }

    // In production, integrate with actual Ozow API
    return {
      success: true,
      paymentUrl: `https://pay.ozow.com?siteCode=${this.siteCode}&amount=${paymentData.amount}&ref=${reference}`,
      reference: reference,
      status: 'pending'
    };
  }

  async verifyPayment(reference: string) {
    // Simulate payment verification
    if (this.testMode) {
      return {
        success: true,
        status: 'completed',
        amount: 15000, // R150.00 in cents
        reference: reference,
        transactionId: `TXN-${Date.now()}`
      };
    }

    // In production, verify with Ozow API
    return { success: false, status: 'failed' };
  }
}

// PayFast integration  
export class PayFastPayment {
  private merchantId: string;
  private merchantKey: string;
  private passphrase: string;
  private testMode: boolean;

  constructor() {
    this.merchantId = process.env.PAYFAST_MERCHANT_ID || '10000100';
    this.merchantKey = process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a';
    this.passphrase = process.env.PAYFAST_PASSPHRASE || 'afriride2025';
    this.testMode = process.env.NODE_ENV !== 'production';
  }

  async initiatePayment(amount: number, reference: string, customerEmail: string, customerName: string) {
    const paymentData = {
      merchant_id: this.merchantId,
      merchant_key: this.merchantKey,
      return_url: `${process.env.BASE_URL}/payment/success`,
      cancel_url: `${process.env.BASE_URL}/payment/cancel`,
      notify_url: `${process.env.BASE_URL}/api/payment/payfast/notify`,
      name_first: customerName.split(' ')[0],
      name_last: customerName.split(' ').slice(1).join(' ') || 'User',
      email_address: customerEmail,
      m_payment_id: reference,
      amount: amount.toFixed(2),
      item_name: 'AfriRide Trip Payment',
      item_description: `Payment for ride ${reference}`,
      passphrase: this.passphrase
    };

    if (this.testMode) {
      return {
        success: true,
        paymentUrl: `https://sandbox.payfast.co.za/eng/process?merchant_id=${this.merchantId}&amount=${amount}&item_name=AfriRide+Trip&m_payment_id=${reference}`,
        reference: reference,
        status: 'pending'
      };
    }

    return {
      success: true,
      paymentUrl: `https://www.payfast.co.za/eng/process`,
      reference: reference,
      status: 'pending',
      formData: paymentData
    };
  }
}

// Stitch Pay integration
export class StitchPayment {
  private clientId: string;
  private clientSecret: string;
  private testMode: boolean;

  constructor() {
    this.clientId = process.env.STITCH_CLIENT_ID || 'test_client_id';
    this.clientSecret = process.env.STITCH_CLIENT_SECRET || 'test_client_secret';
    this.testMode = process.env.NODE_ENV !== 'production';
  }

  async initiatePayment(amount: number, reference: string, customerEmail: string) {
    const paymentData = {
      amount: {
        quantity: Math.round(amount * 100), // Convert to cents
        currency: 'ZAR'
      },
      paymentMethods: {
        bankTransfer: {
          enabled: true
        }
      },
      externalReference: reference,
      successUrl: `${process.env.BASE_URL}/payment/success`,
      errorUrl: `${process.env.BASE_URL}/payment/error`,
      cancelUrl: `${process.env.BASE_URL}/payment/cancel`
    };

    if (this.testMode) {
      return {
        success: true,
        paymentUrl: `https://stitch-payments.netlify.app/simulate?ref=${reference}`,
        reference: reference,
        status: 'pending'
      };
    }

    // In production, integrate with Stitch API
    return {
      success: true,
      paymentUrl: `https://secure.stitch.money/payment/${reference}`,
      reference: reference,
      status: 'pending'
    };
  }
}

// Wallet system
export class WalletPayment {
  async processWalletPayment(userId: number, amount: number, reference: string) {
    // Simulate wallet payment processing
    return {
      success: true,
      transactionId: `WALLET-${Date.now()}`,
      reference: reference,
      amount: amount,
      status: 'completed',
      balance: 250.00 // Remaining wallet balance
    };
  }

  async addFunds(userId: number, amount: number, paymentMethod: string) {
    // Simulate adding funds to wallet
    return {
      success: true,
      transactionId: `TOPUP-${Date.now()}`,
      amount: amount,
      newBalance: 350.00
    };
  }
}

// Main payment processing function
export async function processPayment(
  paymentMethod: string,
  amount: number,
  reference: string,
  customerData: {
    email: string;
    name: string;
    userId: number;
  }
) {
  try {
    switch (paymentMethod) {
      case 'ozow':
        const ozow = new OzowPayment();
        return await ozow.initiatePayment(amount, reference, customerData.email);

      case 'payfast':
        const payfast = new PayFastPayment();
        return await payfast.initiatePayment(amount, reference, customerData.email, customerData.name);

      case 'stitch':
        const stitch = new StitchPayment();
        return await stitch.initiatePayment(amount, reference, customerData.email);

      case 'wallet':
        const wallet = new WalletPayment();
        return await wallet.processWalletPayment(customerData.userId, amount, reference);

      case 'cash':
        return {
          success: true,
          reference: reference,
          status: 'pending_cash',
          message: 'Cash payment will be collected by driver'
        };

      case 'snapscan':
        return {
          success: true,
          qrCode: `https://pos.snapscan.co.za/qr/${reference}`,
          reference: reference,
          status: 'pending_scan',
          amount: amount
        };

      default:
        throw new Error('Unsupported payment method');
    }
  } catch (error) {
    console.error('Payment processing error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Payment processing failed'
    };
  }
}

// Payment webhook handlers
export const handleOzowNotification = (req: Request, res: Response) => {
  const { TransactionReference, Status, Amount } = req.body;
  
  // Verify signature and update ride payment status
  console.log(`Ozow payment notification: ${TransactionReference} - ${Status}`);
  
  // Update ride status in database
  // storage.updateRidePaymentStatus(TransactionReference, Status);
  
  res.status(200).send('OK');
};

export const handlePayFastNotification = (req: Request, res: Response) => {
  const { m_payment_id, payment_status, amount_gross } = req.body;
  
  console.log(`PayFast payment notification: ${m_payment_id} - ${payment_status}`);
  
  // Update ride status in database
  // storage.updateRidePaymentStatus(m_payment_id, payment_status);
  
  res.status(200).send('OK');
};

// Country-specific currency configuration
export const COUNTRY_CURRENCIES = {
  'ZA': { currency: 'ZAR', symbol: 'R', name: 'South African Rand' },
  'KE': { currency: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  'NG': { currency: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  'GH': { currency: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  'UG': { currency: 'UGX', symbol: 'USh', name: 'Ugandan Shilling' },
  'TZ': { currency: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling' },
  'RW': { currency: 'RWF', symbol: 'FRw', name: 'Rwandan Franc' },
  'ET': { currency: 'ETB', symbol: 'Br', name: 'Ethiopian Birr' },
  'ZM': { currency: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha' },
  'BW': { currency: 'BWP', symbol: 'P', name: 'Botswana Pula' }
};

// Country-specific fare rates (base currency units)
export const COUNTRY_FARE_RATES = {
  'ZA': { // South Africa (ZAR)
    standard: { base: 15, perKm: 12, perMin: 2, minimum: 25 },
    share: { base: 10, perKm: 8, perMin: 1.5, minimum: 18 },
    premium: { base: 25, perKm: 18, perMin: 3, minimum: 40 }
  },
  'KE': { // Kenya (KES)  
    standard: { base: 100, perKm: 80, perMin: 15, minimum: 150 },
    share: { base: 70, perKm: 55, perMin: 10, minimum: 100 },
    premium: { base: 150, perKm: 120, perMin: 25, minimum: 250 }
  },
  'NG': { // Nigeria (NGN)
    standard: { base: 500, perKm: 400, perMin: 50, minimum: 800 },
    share: { base: 350, perKm: 280, perMin: 35, minimum: 500 },
    premium: { base: 750, perKm: 600, perMin: 80, minimum: 1200 }
  }
};

// Fare calculation with country-specific rates
export function calculateFare(
  distance: number, // in km
  duration: number, // in minutes
  rideType: 'standard' | 'share' | 'premium' = 'standard',
  isRushHour: boolean = false,
  countryCode: string = 'ZA' // Default to South Africa
) {
  const countryRates = COUNTRY_FARE_RATES[countryCode as keyof typeof COUNTRY_FARE_RATES] || COUNTRY_FARE_RATES['ZA'];
  const currencyInfo = COUNTRY_CURRENCIES[countryCode as keyof typeof COUNTRY_CURRENCIES] || COUNTRY_CURRENCIES['ZA'];
  
  const rates = countryRates[rideType];
  let fare = rates.base + (distance * rates.perKm) + (duration * rates.perMin);

  // Rush hour surcharge (20%)
  const surchargeAmount = isRushHour ? fare * 0.2 : 0;
  if (isRushHour) {
    fare *= 1.2;
  }

  // Apply minimum fare
  fare = Math.max(fare, rates.minimum);

  // Round based on currency (ZAR to nearest 0.50, others to nearest whole unit)
  if (countryCode === 'ZA') {
    fare = Math.round(fare * 2) / 2; // Round to nearest 50 cents
  } else {
    fare = Math.round(fare); // Round to nearest whole unit
  }

  return {
    baseFare: rates.base,
    distanceFare: distance * rates.perKm,
    timeFare: duration * rates.perMin,
    surcharge: surchargeAmount,
    totalFare: fare,
    currency: currencyInfo.currency,
    currencySymbol: currencyInfo.symbol,
    minimumFare: rates.minimum,
    countryCode: countryCode
  };
}