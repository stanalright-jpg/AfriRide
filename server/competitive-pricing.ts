import { z } from "zod";

// Real competitive pricing data by country (2025 market rates)
interface CountryPricing {
  currency: string;
  symbol: string;
  baseFare: number;
  perKmRate: number;
  perMinuteRate: number;
  minimumFare: number;
  bookingFee: number;
  commission: number; // Market standard commission percentage
}

const MARKET_PRICING_2025: Record<string, CountryPricing> = {
  "south-africa": {
    currency: "ZAR",
    symbol: "R",
    baseFare: 8.50,
    perKmRate: 7.00,
    perMinuteRate: 1.20,
    minimumFare: 20.00,
    bookingFee: 1.60,
    commission: 21.5
  },
  "nigeria": {
    currency: "NGN",
    symbol: "₦",
    baseFare: 200,
    perKmRate: 120,
    perMinuteRate: 25,
    minimumFare: 400,
    bookingFee: 50,
    commission: 20
  },
  "kenya": {
    currency: "KES",
    symbol: "KSh",
    baseFare: 60,
    perKmRate: 45,
    perMinuteRate: 8,
    minimumFare: 150,
    bookingFee: 20,
    commission: 22
  },
  "ghana": {
    currency: "GHS",
    symbol: "₵",
    baseFare: 3.50,
    perKmRate: 2.80,
    perMinuteRate: 0.50,
    minimumFare: 8.00,
    bookingFee: 1.00,
    commission: 20
  },
  "uganda": {
    currency: "UGX",
    symbol: "USh",
    baseFare: 1500,
    perKmRate: 1200,
    perMinuteRate: 200,
    minimumFare: 3000,
    bookingFee: 500,
    commission: 18
  },
  "tanzania": {
    currency: "TZS",
    symbol: "TSh",
    baseFare: 1200,
    perKmRate: 900,
    perMinuteRate: 150,
    minimumFare: 2500,
    bookingFee: 300,
    commission: 19
  },
  "egypt": {
    currency: "EGP",
    symbol: "E£",
    baseFare: 15,
    perKmRate: 12,
    perMinuteRate: 2,
    minimumFare: 30,
    bookingFee: 5,
    commission: 25
  },
  "morocco": {
    currency: "MAD",
    symbol: "DH",
    baseFare: 8,
    perKmRate: 6,
    perMinuteRate: 1,
    minimumFare: 15,
    bookingFee: 3,
    commission: 23
  },
  "ethiopia": {
    currency: "ETB",
    symbol: "Br",
    baseFare: 25,
    perKmRate: 18,
    perMinuteRate: 3,
    minimumFare: 50,
    bookingFee: 8,
    commission: 17
  },
  "rwanda": {
    currency: "RWF",
    symbol: "FRw",
    baseFare: 500,
    perKmRate: 400,
    perMinuteRate: 60,
    minimumFare: 1000,
    bookingFee: 200,
    commission: 20
  }
};

// Service type multipliers for different ride categories
const SERVICE_MULTIPLIERS = {
  "standard": 1.0,
  "economy": 0.85,
  "premium": 1.35,
  "xl": 1.25,
  "ladies-only": 1.05,
  "scholar": 0.75
};

// Food delivery pricing structure
const FOOD_DELIVERY_PRICING = {
  baseFee: 0.7, // 70% of ride base fare
  perKmRate: 0.8, // 80% of ride per km rate
  serviceFee: 0.15, // 15% service fee
  smallOrderFee: 2.0 // Additional fee for orders under minimum
};

// Parcel delivery pricing by package type
const PARCEL_PRICING_MULTIPLIERS = {
  "document": 0.6,
  "small": 0.8,
  "medium": 1.0,
  "large": 1.4,
  "fragile": 1.2,
  "electronics": 1.3
};

// Grocery delivery pricing
const GROCERY_DELIVERY_PRICING = {
  baseFee: 0.9, // 90% of ride base fare
  perKmRate: 0.7, // 70% of ride per km rate
  heavyItemSurcharge: 1.2, // 20% surcharge for heavy items
  refrigeratedSurcharge: 1.1 // 10% surcharge for refrigerated items
};

export class CompetitivePricingService {
  private readonly AFRIRIDE_DISCOUNT = 0.05; // 5% below market rates

  constructor() {}

  // Calculate AfriRide pricing (5% below market rates)
  calculateAfriRidePrice(country: string, serviceType: string, distance: number, duration: number, packageType?: string): any {
    const marketPricing = MARKET_PRICING_2025[country.toLowerCase()];
    if (!marketPricing) {
      throw new Error(`Pricing not available for country: ${country}`);
    }

    // Get base market price
    let basePrice = this.calculateMarketPrice(country, serviceType, distance, duration, packageType);
    
    // Apply 5% discount for AfriRide
    const afriridePrice = basePrice * (1 - this.AFRIRIDE_DISCOUNT);
    
    return {
      marketPrice: basePrice,
      afriridePrice: Math.round(afriridePrice * 100) / 100,
      savings: Math.round((basePrice - afriridePrice) * 100) / 100,
      currency: marketPricing.currency,
      symbol: marketPricing.symbol,
      savingsPercentage: this.AFRIRIDE_DISCOUNT * 100
    };
  }

  // Calculate market equivalent price for comparison
  private calculateMarketPrice(country: string, serviceType: string, distance: number, duration: number, packageType?: string): number {
    const pricing = MARKET_PRICING_2025[country.toLowerCase()];
    if (!pricing) return 0;

    let baseCalculation = pricing.baseFare + (distance * pricing.perKmRate) + (duration * pricing.perMinuteRate);
    
    // Apply service type multiplier
    const serviceMultiplier = SERVICE_MULTIPLIERS[serviceType.toLowerCase() as keyof typeof SERVICE_MULTIPLIERS] || 1.0;
    baseCalculation *= serviceMultiplier;

    // Apply service-specific pricing logic
    switch (serviceType.toLowerCase()) {
      case 'food-delivery':
        baseCalculation = this.calculateFoodDeliveryPrice(pricing, distance, duration);
        break;
      case 'parcel-delivery':
        baseCalculation = this.calculateParcelDeliveryPrice(pricing, distance, duration, packageType);
        break;
      case 'grocery-delivery':
        baseCalculation = this.calculateGroceryDeliveryPrice(pricing, distance, duration);
        break;
    }

    // Ensure minimum fare
    baseCalculation = Math.max(baseCalculation, pricing.minimumFare);

    // Add booking fee
    baseCalculation += pricing.bookingFee;

    return Math.round(baseCalculation * 100) / 100;
  }

  private calculateFoodDeliveryPrice(pricing: CountryPricing, distance: number, duration: number): number {
    const baseFee = pricing.baseFare * FOOD_DELIVERY_PRICING.baseFee;
    const distanceFee = distance * pricing.perKmRate * FOOD_DELIVERY_PRICING.perKmRate;
    const timeFee = duration * pricing.perMinuteRate;
    
    return baseFee + distanceFee + timeFee;
  }

  private calculateParcelDeliveryPrice(pricing: CountryPricing, distance: number, duration: number, packageType?: string): number {
    const multiplier = PARCEL_PRICING_MULTIPLIERS[packageType?.toLowerCase() as keyof typeof PARCEL_PRICING_MULTIPLIERS] || PARCEL_PRICING_MULTIPLIERS['medium'];
    const basePrice = pricing.baseFare + (distance * pricing.perKmRate) + (duration * pricing.perMinuteRate);
    
    return basePrice * multiplier;
  }

  private calculateGroceryDeliveryPrice(pricing: CountryPricing, distance: number, duration: number): number {
    const baseFee = pricing.baseFare * GROCERY_DELIVERY_PRICING.baseFee;
    const distanceFee = distance * pricing.perKmRate * GROCERY_DELIVERY_PRICING.perKmRate;
    const timeFee = duration * pricing.perMinuteRate;
    
    return baseFee + distanceFee + timeFee;
  }

  // Get all supported countries
  getSupportedCountries(): string[] {
    return Object.keys(MARKET_PRICING_2025);
  }

  // Get country pricing info
  getCountryPricing(country: string): CountryPricing | null {
    return MARKET_PRICING_2025[country.toLowerCase()] || null;
  }

  // Calculate surge pricing (during peak hours)
  calculateSurgePrice(basePrice: number, surgeMultiplier: number): number {
    return Math.round(basePrice * surgeMultiplier * 100) / 100;
  }

  // Bulk pricing calculation for multiple trips
  calculateBulkPricing(trips: Array<{country: string, serviceType: string, distance: number, duration: number}>): any {
    const results = trips.map(trip => 
      this.calculateAfriRidePrice(trip.country, trip.serviceType, trip.distance, trip.duration)
    );

    const totalMarketPrice = results.reduce((sum, result) => sum + result.marketPrice, 0);
    const totalAfriRidePrice = results.reduce((sum, result) => sum + result.afriridePrice, 0);
    const totalSavings = results.reduce((sum, result) => sum + result.savings, 0);

    return {
      trips: results,
      totals: {
        marketPrice: Math.round(totalMarketPrice * 100) / 100,
        afriridePrice: Math.round(totalAfriRidePrice * 100) / 100,
        totalSavings: Math.round(totalSavings * 100) / 100,
        savingsPercentage: this.AFRIRIDE_DISCOUNT * 100
      }
    };
  }

  // Dynamic pricing based on demand and supply
  calculateDynamicPrice(basePrice: number, demandLevel: 'low' | 'medium' | 'high' | 'surge'): number {
    const demandMultipliers = {
      'low': 0.9,
      'medium': 1.0,
      'high': 1.2,
      'surge': 1.5
    };

    const adjustedPrice = basePrice * demandMultipliers[demandLevel];
    return Math.round(adjustedPrice * 100) / 100;
  }

  // Subscription package pricing
  calculateSubscriptionDiscount(regularPrice: number, packageType: 'weekly' | 'monthly'): any {
    const discounts = {
      'weekly': 0.15, // 15% discount
      'monthly': 0.30 // 30% discount
    };

    const discount = discounts[packageType];
    const discountedPrice = regularPrice * (1 - discount);

    return {
      regularPrice: Math.round(regularPrice * 100) / 100,
      discountedPrice: Math.round(discountedPrice * 100) / 100,
      savings: Math.round((regularPrice - discountedPrice) * 100) / 100,
      discountPercentage: discount * 100
    };
  }
}

export const competitivePricing = new CompetitivePricingService();