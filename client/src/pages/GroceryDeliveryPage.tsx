import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, Search, Store, Clock, Star, Truck, Plus, Minus, Mic, Brain, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { VoiceOrdering } from "@/components/voice-ordering";
import { SmartShoppingList } from "@/components/smart-shopping-list";
import { CompetitivePricing } from "@/components/competitive-pricing";
import { useDebounce } from "@/hooks/useDebounce";
import { GroceryCheckout } from "@/components/grocery-checkout";
import type { GroceryStore, GroceryProduct, GroceryCategory } from "@shared/schema";

// Using types from shared schema

interface CartItem {
  product: GroceryProduct;
  quantity: number;
}

export default function GroceryDeliveryPage() {
  console.log('=== GroceryDeliveryPage Component Starting ===');
  
  // Simple test render first
  if (true) {
    return (
      <div style={{ padding: '20px', backgroundColor: 'white', minHeight: '100vh' }}>
        <h1 style={{ color: 'black', fontSize: '24px' }}>🛒 Grocery Delivery Test</h1>
        <p style={{ color: 'black' }}>This is a test to see if the component renders</p>
        <div style={{ color: 'black', marginTop: '10px' }}>
          If you can see this, the routing works and the component is loading!
        </div>
      </div>
    );
  }
  
  const [selectedStore, setSelectedStore] = useState<GroceryStore | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300); // 300ms debounce
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const queryClient = useQueryClient();

  console.log('GroceryDeliveryPage loading...');

  // Fetch grocery stores with optimized caching and error handling
  const { data: storeResponse, isLoading: storesLoading, error: storesError } = useQuery({
    queryKey: ["/api/grocery/stores", "-26.2041", "28.0473"],
    queryFn: async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
      
      try {
        const response = await fetch("/api/grocery/stores?lat=-26.2041&lng=28.0473", {
          signal: controller.signal,
          headers: {
            'Cache-Control': 'max-age=300', // 5 min cache
          }
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes (formerly cacheTime)
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
  
  const stores = storeResponse?.stores || [];
  console.log('Stores loaded:', stores.length, 'selectedStore:', selectedStore);
  
  // Performance monitoring
  if (storesError) {
    console.error('Store loading error:', storesError);
  }

  // Fetch categories for selected store with optimized caching
  const { data: categoryResponse } = useQuery({
    queryKey: ["/api/grocery/categories", selectedStore?.id],
    queryFn: async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      try {
        const response = await fetch(`/api/grocery/categories?storeId=${selectedStore?.id}`, {
          signal: controller.signal,
          headers: { 'Cache-Control': 'max-age=600' } // 10 min cache
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    },
    enabled: !!selectedStore,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
  });
  
  const categories = categoryResponse?.categories || [];

  // Fetch products with debounced search and optimized caching
  const { data: productResponse, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/grocery/products", selectedStore?.id, selectedCategory, debouncedSearchQuery],
    queryFn: async () => {
      let url = `/api/grocery/products?storeId=${selectedStore?.id}`;
      if (selectedCategory) url += `&categoryId=${selectedCategory}`;
      if (debouncedSearchQuery) url += `&search=${encodeURIComponent(debouncedSearchQuery)}`;
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { 'Cache-Control': 'max-age=180' } // 3 min cache for products
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    },
    enabled: !!selectedStore,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    retry: 2,
    // Debounce search queries
    select: (data) => data,
  });
  
  const products = productResponse?.products || [];

  // Create grocery order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await fetch("/api/grocery/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Order placed successfully!" });
      setCart([]);
      setShowCart(false);
      queryClient.invalidateQueries({ queryKey: ["/api/grocery/orders"] });
    },
    onError: () => {
      toast({ title: "Failed to place order", variant: "destructive" });
    },
  });

  const addToCart = (product: GroceryProduct) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.product.id === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.product.id === productId);
      if (existingItem && existingItem.quantity > 1) {
        return prev.map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter(item => item.product.id !== productId);
    });
  };

  const getCartTotal = () => {
    const subtotal = cart.reduce((total, item) => 
      total + (parseFloat(item.product.price) * item.quantity), 0
    );
    const deliveryFee = selectedStore ? parseFloat(selectedStore.deliveryFee?.toString() || "0") : 0;
    const serviceFee = 15; // Fixed service fee
    return { subtotal, deliveryFee, serviceFee, total: subtotal + deliveryFee + serviceFee };
  };

  const placeOrder = () => {
    if (!selectedStore || cart.length === 0) return;

    const { subtotal, deliveryFee, serviceFee, total } = getCartTotal();
    
    const orderData = {
      storeId: selectedStore.id,
      items: cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      })),
      subtotal: subtotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      serviceFee: serviceFee.toFixed(2),
      totalAmount: total.toFixed(2),
      deliveryAddress: {
        lat: -25.7479, // Default to Pretoria coordinates
        lng: 28.2293,
        address: "123 Main Street, Pretoria, South Africa",
        deliveryInstructions: "Please ring the doorbell"
      },
      storeAddress: {
        lat: (selectedStore.location as any)?.lat || 0,
        lng: (selectedStore.location as any)?.lng || 0,
        address: selectedStore.address
      },
      paymentMethod: "cash",
      orderNumber: `GR${Date.now()}`,
      shoppingInstructions: "Please choose fresh produce",
      substitutionPreference: "allow"
    };

    createOrderMutation.mutate(orderData);
  };

  // Store logo mapping
  const storeLogos: { [key: string]: string } = {
    'PNP': '#e31e24', // Pick n Pay red
    'CHECKERS': '#00a651', // Checkers green  
    'WOOLWORTHS': '#000000', // Woolworths black
    'SPAR': '#ff6600', // SPAR orange
    'pick-n-pay': '#e31e24', // Alternative mapping
    'checkers': '#00a651',
    'woolworths': '#000000', 
    'spar': '#ff6600',
    'shoprite': '#0066cc', // Shoprite blue
    'massmart': '#d32f2f', // Massmart red
  };

  const getStoreColor = (chainId: string) => {
    return storeLogos[chainId] || storeLogos[chainId.toLowerCase()] || '#6b7280';
  };

  const getStoreIcon = (chainId: string) => {
    const icons: { [key: string]: string } = {
      'PNP': '🛒',
      'CHECKERS': '✓', 
      'WOOLWORTHS': '🌿',
      'SPAR': '⭐',
      'pick-n-pay': '🛒', // Alternative mapping
      'checkers': '✓',
      'woolworths': '🌿',
      'spar': '⭐',
      'shoprite': '🏪',
      'massmart': '🏬',
    };
    return icons[chainId] || icons[chainId.toLowerCase()] || '🏪';
  };

  // Show checkout if requested
  if (showCheckout && selectedStore) {
    return (
      <GroceryCheckout
        store={selectedStore}
        cart={cart}
        onOrderComplete={() => {
          setCart([]);
          setShowCheckout(false);
          setSelectedStore(null);
        }}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

  console.log('=== About to render, selectedStore:', selectedStore, 'stores length:', stores.length, 'loading:', storesLoading);
  
  if (!selectedStore) {
    console.log('=== Rendering store selection view ===');
    return (
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🛒 Grocery Delivery
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Choose your favorite store and get fresh groceries delivered
          </p>
        </div>



        {/* Quick Store Tabs */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {['PNP', 'CHECKERS', 'WOOLWORTHS', 'SPAR'].map((chainId) => {
              const storeOfChain = stores.find((s: GroceryStore) => {
                // Map store names to chains for now
                const nameToChain: { [key: string]: string } = {
                  'pick n pay': 'PNP',
                  'checkers': 'CHECKERS', 
                  'woolworths': 'WOOLWORTHS',
                  'spar': 'SPAR'
                };
                return nameToChain[s.name.toLowerCase()] === chainId;
              });
              const displayName = chainId === 'PNP' ? 'Pick n Pay' : 
                                  chainId === 'CHECKERS' ? 'Checkers' :
                                  chainId === 'WOOLWORTHS' ? 'Woolworths' : 'SPAR';
              return (
                <button
                  key={chainId}
                  onClick={() => storeOfChain && setSelectedStore(storeOfChain)}
                  disabled={!storeOfChain}
                  className={`px-6 py-3 rounded-lg border-2 transition-all duration-200 ${
                    storeOfChain 
                      ? 'hover:shadow-md cursor-pointer' 
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                  style={{
                    borderColor: getStoreColor(chainId),
                    backgroundColor: storeOfChain ? `${getStoreColor(chainId)}10` : '#f5f5f5'
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getStoreIcon(chainId)}</span>
                    <div className="text-left">
                      <div 
                        className="font-semibold text-sm"
                        style={{ color: getStoreColor(chainId) }}
                      >
                        {displayName}
                      </div>
                      {storeOfChain && (
                        <div className="text-xs text-gray-600">
                          Delivery R{storeOfChain.deliveryFee}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {storesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold mb-4 text-center">Available Stores</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stores.map((store: GroceryStore) => (
                <Card 
                  key={store.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-orange-300"
                  onClick={() => setSelectedStore(store)}
                >
                  {/* Store Header with Brand Colors */}
                  <div 
                    className="relative h-24 rounded-t-lg flex items-center justify-center"
                    style={{ backgroundColor: `${getStoreColor(store.storeType)}15` }}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-1">{getStoreIcon(store.storeType)}</div>
                      <h3 
                        className="font-bold text-lg"
                        style={{ color: getStoreColor(store.storeType) }}
                      >
                        {store.name}
                      </h3>
                    </div>
                    {store.isActive && (
                      <Badge className="absolute top-2 right-2 bg-green-500 text-white">
                        Online
                      </Badge>
                    )}
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{parseFloat(store.rating || "0").toFixed(1)}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">Delivery</div>
                          <div className="text-sm font-medium">R{store.deliveryFee}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{store.estimatedDeliveryTime} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>Min R{store.minimumOrder}</span>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full text-white" 
                        size="sm"
                        style={{ backgroundColor: getStoreColor(store.storeType) }}
                      >
                        Shop Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Button 
            variant="ghost" 
            onClick={() => setSelectedStore(null)}
            className="mb-2"
          >
            ← Back to Stores
          </Button>
          <h1 className="text-2xl font-bold">{selectedStore.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{selectedStore.address}</p>
        </div>
        
        <Button 
          onClick={() => setShowCart(!showCart)}
          className="relative"
          variant={showCart ? "default" : "outline"}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 text-xs flex items-center justify-center">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Categories and Search */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Search & Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="space-y-2">
                <Button
                  variant={selectedCategory === null ? "default" : "ghost"}
                  onClick={() => setSelectedCategory(null)}
                  className="w-full justify-start"
                >
                  All Categories
                </Button>
                {categories.map((category: GroceryCategory) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "ghost"}
                    onClick={() => setSelectedCategory(category.id)}
                    className="w-full justify-start"
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content - Products */}
        <div className={`${showCart ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((product: GroceryProduct) => (
                <Card key={product.id} className="relative">
                  {product.isOrganic && (
                    <Badge className="absolute top-2 right-2 z-10 bg-green-500">
                      Organic
                    </Badge>
                  )}
                  
                  <div className="relative">
                    <div className="w-full h-48 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-800 dark:to-green-900 rounded-t-lg flex items-center justify-center">
                      <span className="text-4xl">🛒</span>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="mb-2">
                      <h3 className="font-semibold">{product.name}</h3>
                      {product.brand && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">{product.brand}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">{product.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-lg font-bold text-green-600">
                          R{product.price}
                        </span>
                        <p className="text-xs text-gray-500">per {product.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Stock: {product.stockQuantity || 0}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      {cart.find(item => item.product.id === product.id) ? (
                        <div className="flex items-center space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="font-medium">
                            {cart.find(item => item.product.id === product.id)?.quantity}
                          </span>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addToCart(product)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          onClick={() => addToCart(product)}
                          disabled={!product.isAvailable || !product.stockQuantity}
                          className="w-full"
                        >
                          {!product.isAvailable || !product.stockQuantity ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Cart Sidebar */}
        {showCart && (
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Your Cart</CardTitle>
                <CardDescription>
                  {cart.length} items
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Your cart is empty</p>
                ) : (
                  <>
                    <div className="space-y-4 mb-4 max-h-64 overflow-y-auto">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.product.name}</p>
                            <p className="text-xs text-gray-500">R{item.product.price} each</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => removeFromCart(item.product.id)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm font-medium w-8 text-center">
                              {item.quantity}
                            </span>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => addToCart(item.product)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>R{getCartTotal().subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Delivery fee:</span>
                        <span>R{getCartTotal().deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Service fee:</span>
                        <span>R{getCartTotal().serviceFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg border-t pt-2">
                        <span>Total:</span>
                        <span>R{getCartTotal().total.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full mt-4"
                      onClick={() => setShowCheckout(true)}
                      disabled={getCartTotal().subtotal < parseFloat(selectedStore.minimumOrder?.toString() || "0")}
                    >
                      {getCartTotal().subtotal < parseFloat(selectedStore.minimumOrder?.toString() || "0") ? 
                      'Minimum Order Not Met' : 'Proceed to Checkout'}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}