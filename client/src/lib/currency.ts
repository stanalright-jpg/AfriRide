// Currency utility functions for country-specific formatting

export interface CountryData {
  id: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  dialCode: string;
  exchangeRate?: number; // Rate to USD for conversion
}

export const currencyData: Record<string, CountryData> = {
  za: {
    id: 'za',
    name: 'South Africa',
    flag: '🇿🇦',
    currency: 'ZAR',
    currencySymbol: 'R',
    dialCode: '+27',
    exchangeRate: 18.5 // 1 USD = 18.5 ZAR (approximate)
  },
  ng: {
    id: 'ng',
    name: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN',
    currencySymbol: '₦',
    dialCode: '+234',
    exchangeRate: 800 // 1 USD = 800 NGN (approximate)
  },
  ke: {
    id: 'ke',
    name: 'Kenya',
    flag: '🇰🇪',
    currency: 'KES',
    currencySymbol: 'KSh',
    dialCode: '+254',
    exchangeRate: 140 // 1 USD = 140 KES (approximate)
  },
  gh: {
    id: 'gh',
    name: 'Ghana',
    flag: '🇬🇭',
    currency: 'GHS',
    currencySymbol: 'GH₵',
    dialCode: '+233',
    exchangeRate: 12 // 1 USD = 12 GHS (approximate)
  },
  ug: {
    id: 'ug',
    name: 'Uganda',
    flag: '🇺🇬',
    currency: 'UGX',
    currencySymbol: 'USh',
    dialCode: '+256',
    exchangeRate: 3700 // 1 USD = 3700 UGX (approximate)
  },
  tz: {
    id: 'tz',
    name: 'Tanzania',
    flag: '🇹🇿',
    currency: 'TZS',
    currencySymbol: 'TSh',
    dialCode: '+255',
    exchangeRate: 2500 // 1 USD = 2500 TZS (approximate)
  },
  eg: {
    id: 'eg',
    name: 'Egypt',
    flag: '🇪🇬',
    currency: 'EGP',
    currencySymbol: 'E£',
    dialCode: '+20',
    exchangeRate: 31 // 1 USD = 31 EGP (approximate)
  },
  ma: {
    id: 'ma',
    name: 'Morocco',
    flag: '🇲🇦',
    currency: 'MAD',
    currencySymbol: 'DH',
    dialCode: '+212',
    exchangeRate: 10 // 1 USD = 10 MAD (approximate)
  },
  et: {
    id: 'et',
    name: 'Ethiopia',
    flag: '🇪🇹',
    currency: 'ETB',
    currencySymbol: 'Br',
    dialCode: '+251',
    exchangeRate: 55 // 1 USD = 55 ETB (approximate)
  },
  rw: {
    id: 'rw',
    name: 'Rwanda',
    flag: '🇷🇼',
    currency: 'RWF',
    currencySymbol: 'FRw',
    dialCode: '+250',
    exchangeRate: 1300 // 1 USD = 1300 RWF (approximate)
  }
};

/**
 * Format currency amount for the specified country
 */
export function formatCurrency(
  amount: number | string,
  countryId: string = 'za',
  options: {
    showSymbol?: boolean;
    showCurrency?: boolean;
    decimals?: number;
  } = {}
): string {
  const {
    showSymbol = true,
    showCurrency = false,
    decimals = 2
  } = options;

  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const country = currencyData[countryId] || currencyData.za;
  
  // Format the number with appropriate decimals
  const formatted = numAmount.toFixed(decimals);
  
  // Build the currency string
  let result = formatted;
  
  if (showSymbol) {
    result = `${country.currencySymbol}${formatted}`;
  }
  
  if (showCurrency) {
    result += ` ${country.currency}`;
  }
  
  return result;
}

/**
 * Convert amount from base currency (ZAR) to target country currency
 */
export function convertCurrency(
  amount: number | string,
  fromCountryId: string = 'za',
  toCountryId: string = 'za'
): number {
  if (fromCountryId === toCountryId) {
    return typeof amount === 'string' ? parseFloat(amount) : amount;
  }
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const fromCountry = currencyData[fromCountryId] || currencyData.za;
  const toCountry = currencyData[toCountryId] || currencyData.za;
  
  // Convert to USD first, then to target currency
  const usdAmount = numAmount / (fromCountry.exchangeRate || 1);
  const targetAmount = usdAmount * (toCountry.exchangeRate || 1);
  
  return Math.round(targetAmount * 100) / 100; // Round to 2 decimal places
}

/**
 * Get localized pricing for different ride types
 */
export function getLocalizedPricing(countryId: string = 'za') {
  const basePrices = {
    standard: 42, // Base price in ZAR
    share: 30,
    premium: 63,
    ladies_only: 46,
    scholar: 25,
    food_delivery: 25,
    parcel_delivery: 35,
    large_delivery: 85
  };
  
  const localizedPrices: Record<string, number> = {};
  
  Object.entries(basePrices).forEach(([type, price]) => {
    localizedPrices[type] = convertCurrency(price, 'za', countryId);
  });
  
  return localizedPrices;
}

/**
 * Get payment methods available for a country
 */
export function getPaymentMethods(countryId: string = 'za'): string[] {
  const paymentMethods: Record<string, string[]> = {
    za: ['Cash', 'Ozow', 'SnapScan', 'PayFast', 'AfriRide Wallet'],
    ng: ['Cash', 'Paystack', 'Flutterwave', 'Bank Transfer', 'USSD'],
    ke: ['Cash', 'M-Pesa', 'Airtel Money', 'T-Kash', 'Bank Transfer'],
    gh: ['Cash', 'Mobile Money', 'Paystack', 'Bank Transfer'],
    ug: ['Cash', 'Mobile Money', 'Airtel Money', 'Bank Transfer'],
    tz: ['Cash', 'M-Pesa', 'Airtel Money', 'Tigo Pesa', 'Bank Transfer'],
    eg: ['Cash', 'Fawry', 'Vodafone Cash', 'Bank Transfer', 'Credit Card'],
    ma: ['Cash', 'CIH Mobile', 'Orange Money', 'Bank Transfer', 'Credit Card'],
    et: ['Cash', 'HelloCash', 'M-Birr', 'Bank Transfer'],
    rw: ['Cash', 'MoMo', 'Airtel Money', 'Bank Transfer']
  };
  
  return paymentMethods[countryId] || paymentMethods.za;
}

/**
 * Get phone number format for a country
 */
export function formatPhoneNumber(phone: string, countryId: string = 'za'): string {
  const country = currencyData[countryId] || currencyData.za;
  
  // Remove any existing country code
  let cleanPhone = phone.replace(/^\+?[0-9]{1,3}/, '');
  
  // Add the country's dial code
  return `${country.dialCode}${cleanPhone}`;
}

/**
 * Get country-specific app configurations
 */
export function getCountryConfig(countryId: string = 'za') {
  const configs: Record<string, any> = {
    za: {
      mapCenter: { lat: -25.7479, lng: 28.2293 }, // Pretoria
      mapZoom: 11,
      timeZone: 'Africa/Johannesburg',
      emergencyNumber: '10111',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h'
    },
    ng: {
      mapCenter: { lat: 9.0579, lng: 7.4951 }, // Abuja
      mapZoom: 10,
      timeZone: 'Africa/Lagos',
      emergencyNumber: '199',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12h'
    },
    ke: {
      mapCenter: { lat: -1.2864, lng: 36.8172 }, // Nairobi
      mapZoom: 11,
      timeZone: 'Africa/Nairobi',
      emergencyNumber: '999',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h'
    },
    gh: {
      mapCenter: { lat: 5.6037, lng: -0.1870 }, // Accra
      mapZoom: 11,
      timeZone: 'Africa/Accra',
      emergencyNumber: '191',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12h'
    }
  };
  
  return configs[countryId] || configs.za;
}

export default {
  formatCurrency,
  convertCurrency,
  getLocalizedPricing,
  getPaymentMethods,
  formatPhoneNumber,
  getCountryConfig,
  currencyData
};