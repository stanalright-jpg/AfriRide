import { z } from "zod";

// API Configuration for South African grocery stores
interface GroceryAPIConfig {
  baseUrl: string;
  apiKey?: string;
  authHeader?: string;
  rateLimit: number; // requests per minute
}

// Grocery store API configurations
const GROCERY_APIS: Record<string, GroceryAPIConfig> = {
  picknpay: {
    baseUrl: process.env.PICKNPAY_API_URL || "https://api.picknpay.co.za/v1",
    apiKey: process.env.PICKNPAY_API_KEY,
    authHeader: "X-API-Key",
    rateLimit: 60
  },
  checkers: {
    baseUrl: process.env.CHECKERS_API_URL || "https://api.checkers.co.za/v1",
    apiKey: process.env.CHECKERS_API_KEY,
    authHeader: "Authorization",
    rateLimit: 100
  },
  woolworths: {
    baseUrl: process.env.WOOLWORTHS_API_URL || "https://api.woolworths.co.za/v1",
    apiKey: process.env.WOOLWORTHS_API_KEY,
    authHeader: "X-WW-API-Key",
    rateLimit: 50
  },
  spar: {
    baseUrl: process.env.SPAR_API_URL || "https://api.spar.co.za/v1",
    apiKey: process.env.SPAR_API_KEY,
    authHeader: "X-SPAR-Key",
    rateLimit: 80
  }
};

// Product schema for API validation
const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  price: z.number(),
  originalPrice: z.number().optional(),
  category: z.string(),
  brand: z.string().optional(),
  imageUrl: z.string().url().optional(),
  isAvailable: z.boolean().default(true),
  stock: z.number().optional(),
  unitType: z.string().optional(), // kg, g, l, ml, piece
  nutritionalInfo: z.record(z.any()).optional(),
  allergens: z.array(z.string()).optional(),
  isOrganic: z.boolean().default(false),
  isFreshProduce: z.boolean().default(false)
});

const StoreSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  location: z.object({
    lat: z.number(),
    lng: z.number()
  }),
  phone: z.string(),
  email: z.string().email(),
  isOpen: z.boolean(),
  deliveryRadius: z.number(), // in km
  minimumOrder: z.number(),
  deliveryFee: z.number(),
  estimatedDeliveryTime: z.number(), // in minutes
  openingHours: z.record(z.object({
    open: z.string(),
    close: z.string()
  }))
});

export class GroceryAPIService {
  private rateLimiters: Map<string, { count: number; resetTime: number }> = new Map();

  constructor() {
    // Initialize rate limiters
    Object.keys(GROCERY_APIS).forEach(store => {
      this.rateLimiters.set(store, { count: 0, resetTime: Date.now() + 60000 });
    });
  }

  private checkRateLimit(storeId: string): boolean {
    const limiter = this.rateLimiters.get(storeId);
    const config = GROCERY_APIS[storeId];
    
    if (!limiter || !config) return false;

    const now = Date.now();
    if (now > limiter.resetTime) {
      limiter.count = 0;
      limiter.resetTime = now + 60000;
    }

    if (limiter.count >= config.rateLimit) {
      return false;
    }

    limiter.count++;
    return true;
  }

  private async makeAPIRequest(storeId: string, endpoint: string, options: RequestInit = {}): Promise<any> {
    const config = GROCERY_APIS[storeId];
    if (!config) {
      throw new Error(`Unknown store: ${storeId}`);
    }

    if (!this.checkRateLimit(storeId)) {
      throw new Error(`Rate limit exceeded for ${storeId}`);
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>
    };

    if (config.apiKey && config.authHeader) {
      headers[config.authHeader] = config.apiKey;
    }

    const response = await fetch(`${config.baseUrl}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get stores by location
  async getStores(lat: number, lng: number, radius: number = 10): Promise<any[]> {
    const stores: any[] = [];

    for (const [storeId, config] of Object.entries(GROCERY_APIS)) {
      try {
        if (!config.apiKey) {
          console.warn(`No API key configured for ${storeId}, skipping`);
          continue;
        }

        const storeData = await this.makeAPIRequest(
          storeId,
          `/stores?lat=${lat}&lng=${lng}&radius=${radius}`
        );

        const validatedStores = storeData.map((store: any) => ({
          ...store,
          storeId,
          apiSource: storeId
        }));

        stores.push(...validatedStores);
      } catch (error) {
        console.error(`Error fetching stores from ${storeId}:`, error);
        // Continue with other stores even if one fails
      }
    }

    return stores;
  }

  // Get products from a specific store
  async getProducts(storeId: string, storeLocationId: string, categoryId?: string, searchTerm?: string): Promise<any[]> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      let endpoint = `/stores/${storeLocationId}/products`;
      const params = new URLSearchParams();
      
      if (categoryId) params.append('category', categoryId);
      if (searchTerm) params.append('search', searchTerm);
      
      if (params.toString()) {
        endpoint += `?${params.toString()}`;
      }

      const products = await this.makeAPIRequest(storeId, endpoint);
      
      return products.map((product: any) => ({
        ...product,
        storeId,
        apiSource: storeId
      }));
    } catch (error) {
      console.error(`Error fetching products from ${storeId}:`, error);
      throw error;
    }
  }

  // Get product categories
  async getCategories(storeId: string, storeLocationId: string): Promise<any[]> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const categories = await this.makeAPIRequest(
        storeId,
        `/stores/${storeLocationId}/categories`
      );

      return categories.map((category: any) => ({
        ...category,
        storeId,
        apiSource: storeId
      }));
    } catch (error) {
      console.error(`Error fetching categories from ${storeId}:`, error);
      throw error;
    }
  }

  // Check product availability and pricing
  async checkProductAvailability(storeId: string, storeLocationId: string, productIds: string[]): Promise<any[]> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const availability = await this.makeAPIRequest(
        storeId,
        `/stores/${storeLocationId}/products/availability`,
        {
          method: 'POST',
          body: JSON.stringify({ productIds })
        }
      );

      return availability;
    } catch (error) {
      console.error(`Error checking availability from ${storeId}:`, error);
      throw error;
    }
  }

  // Create order with store
  async createOrder(storeId: string, storeLocationId: string, orderData: any): Promise<any> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const order = await this.makeAPIRequest(
        storeId,
        `/stores/${storeLocationId}/orders`,
        {
          method: 'POST',
          body: JSON.stringify(orderData)
        }
      );

      return {
        ...order,
        storeId,
        apiSource: storeId
      };
    } catch (error) {
      console.error(`Error creating order with ${storeId}:`, error);
      throw error;
    }
  }

  // Get order status
  async getOrderStatus(storeId: string, orderId: string): Promise<any> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const orderStatus = await this.makeAPIRequest(
        storeId,
        `/orders/${orderId}/status`
      );

      return orderStatus;
    } catch (error) {
      console.error(`Error fetching order status from ${storeId}:`, error);
      throw error;
    }
  }

  // Get real-time pricing for a basket
  async calculateBasketTotal(storeId: string, storeLocationId: string, items: Array<{productId: string, quantity: number}>): Promise<any> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const basketTotal = await this.makeAPIRequest(
        storeId,
        `/stores/${storeLocationId}/basket/calculate`,
        {
          method: 'POST',
          body: JSON.stringify({ items })
        }
      );

      return basketTotal;
    } catch (error) {
      console.error(`Error calculating basket total from ${storeId}:`, error);
      throw error;
    }
  }

  // Get delivery time estimates
  async getDeliveryEstimate(storeId: string, storeLocationId: string, deliveryAddress: string): Promise<any> {
    const config = GROCERY_APIS[storeId];
    if (!config?.apiKey) {
      throw new Error(`API not configured for ${storeId}`);
    }

    try {
      const estimate = await this.makeAPIRequest(
        storeId,
        `/stores/${storeLocationId}/delivery/estimate`,
        {
          method: 'POST',
          body: JSON.stringify({ address: deliveryAddress })
        }
      );

      return estimate;
    } catch (error) {
      console.error(`Error getting delivery estimate from ${storeId}:`, error);
      throw error;
    }
  }
}

export const groceryAPI = new GroceryAPIService();