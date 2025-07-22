import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, Search, Store, Clock, Star, Truck, Plus, Minus, Mic, Brain } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { VoiceOrdering } from "@/components/voice-ordering";
import { SmartShoppingList } from "@/components/smart-shopping-list";
import { CompetitivePricing } from "@/components/competitive-pricing";

interface GroceryStore {
  id: number;
  name: string;
  description: string;
  address: string;
  storeType: string;
  rating: string;
  totalRatings: number;
  deliveryFee: string;
  minimumOrder: string;
  estimatedDeliveryTime: number;
  imageUrl?: string;
  freeDeliveryThreshold: string;
}

interface GroceryProduct {
  id: number;
  storeId: number;
  categoryId: number;
  name: string;
  description: string;
  price: string;
  originalPrice?: string;
  unit: string;
  brand?: string;
  imageUrl?: string;
  stockQuantity: number;
  isAvailable: boolean;
  isOrganic: boolean;
  isOnSale: boolean;
}

interface GroceryCategory {
  id: number;
  name: string;
  description: string;
  iconName?: string;
}

interface CartItem {
  product: GroceryProduct;
  quantity: number;
}

export default function GroceryDeliveryPage() {
  const [selectedStore, setSelectedStore] = useState<GroceryStore | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const queryClient = useQueryClient();

  // Fetch grocery stores
  const { data: stores = [], isLoading: storesLoading } = useQuery({
    queryKey: ["/api/grocery/stores"],
    queryFn: () => apiRequest("/api/grocery/stores"),
  });

  // Fetch categories for selected store
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/grocery/categories", selectedStore?.id],
    queryFn: () => apiRequest(`/api/grocery/categories?storeId=${selectedStore?.id}`),
    enabled: !!selectedStore,
  });

  // Fetch products for selected store
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["/api/grocery/products", selectedStore?.id, selectedCategory, searchQuery],
    queryFn: () => {
      let url = `/api/grocery/products?storeId=${selectedStore?.id}`;
      if (selectedCategory) url += `&categoryId=${selectedCategory}`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      return apiRequest(url);
    },
    enabled: !!selectedStore,
  });

  // Create grocery order mutation
  const createOrderMutation = useMutation({
    mutationFn: (orderData: any) => apiRequest("/api/grocery/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    }),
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
    const deliveryFee = selectedStore ? parseFloat(selectedStore.deliveryFee) : 0;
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
        lat: selectedStore.location?.lat || -25.7479,
        lng: selectedStore.location?.lng || 28.2293,
        address: selectedStore.address
      },
      paymentMethod: "cash",
      orderNumber: `GR${Date.now()}`,
      shoppingInstructions: "Please choose fresh produce",
      substitutionPreference: "allow"
    };

    createOrderMutation.mutate(orderData);
  };

  if (!selectedStore) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🛒 Grocery Delivery
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Fresh groceries delivered to your doorstep
          </p>
        </div>

        {storesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="flex justify-between">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store: GroceryStore) => (
              <Card key={store.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <div className="relative">
                  {store.imageUrl ? (
                    <img 
                      src={store.imageUrl} 
                      alt={store.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-green-400 to-green-600 rounded-t-lg flex items-center justify-center">
                      <Store className="h-16 w-16 text-white" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="bg-white/90">
                      {store.storeType}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-4">
                  <div className="mb-2">
                    <h3 className="font-semibold text-lg">{store.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {store.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center mb-2">
                    <Star className="h-4 w-4 text-yellow-400 mr-1" />
                    <span className="text-sm font-medium">{store.rating}</span>
                    <span className="text-sm text-gray-500 ml-1">
                      ({store.totalRatings} reviews)
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm mb-4">
                    <div className="flex items-center">
                      <Truck className="h-4 w-4 mr-1" />
                      <span>R{store.deliveryFee} delivery</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{store.estimatedDeliveryTime} min</span>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => setSelectedStore(store)}
                    className="w-full"
                  >
                    Shop Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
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
                  {product.isOnSale && (
                    <Badge className="absolute top-2 left-2 z-10 bg-red-500">
                      Sale
                    </Badge>
                  )}
                  {product.isOrganic && (
                    <Badge className="absolute top-2 right-2 z-10 bg-green-500">
                      Organic
                    </Badge>
                  )}
                  
                  <div className="relative">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-800 dark:to-green-900 rounded-t-lg flex items-center justify-center">
                        <span className="text-4xl">🛒</span>
                      </div>
                    )}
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
                        {product.originalPrice && parseFloat(product.originalPrice) > parseFloat(product.price) && (
                          <span className="text-sm text-gray-500 line-through ml-2">
                            R{product.originalPrice}
                          </span>
                        )}
                        <p className="text-xs text-gray-500">per {product.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Stock: {product.stockQuantity}</p>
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
                          disabled={!product.isAvailable || product.stockQuantity === 0}
                          className="w-full"
                        >
                          {!product.isAvailable || product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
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
                      onClick={placeOrder}
                      disabled={createOrderMutation.isPending}
                    >
                      {createOrderMutation.isPending ? 'Placing Order...' : 'Place Order'}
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