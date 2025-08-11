import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Store, MapPin, Clock, DollarSign, User, MessageSquare, Plus, Minus, Search, Star } from 'lucide-react';
import { useLocation } from "wouter";
import { useAuth } from '@/contexts/auth-context';
import { useCountry } from '@/components/country-selector';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { ServicePageLayout } from '@/components/service-page-layout';
import { MapContainer } from "@/components/map-container";

interface GroceryItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
  brand?: string;
  size?: string;
  notes?: string;
}

interface GroceryOrder {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  storeId: string;
  items: GroceryItem[];
  specialInstructions: string;
  deliveryTime: string;
  paymentMethod: string;
  totalAmount: number;
  deliveryFee: number;
  serviceFee: number;
}

interface Store {
  id: string;
  name: string;
  description: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  categories: string[];
  location: string;
  isOpen: boolean;
  popularItems: string[];
}

export default function GroceryDeliveryPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [orderData, setOrderData] = useState<GroceryOrder>({
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
    deliveryAddress: '',
    storeId: '',
    items: [],
    specialInstructions: '',
    deliveryTime: 'asap',
    paymentMethod: 'cash',
    totalAmount: 0,
    deliveryFee: 0,
    serviceFee: 0,
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock stores data with South African supermarkets
  const availableStores: Store[] = [
    {
      id: 'pick-n-pay-1',
      name: 'Pick n Pay',
      description: 'South Africa\'s favorite supermarket chain',
      rating: 4.3,
      deliveryTime: '45-60 min',
      deliveryFee: 35,
      minimumOrder: 150,
      categories: ['Fresh Produce', 'Dairy & Eggs', 'Meat & Fish', 'Bakery', 'Pantry', 'Beverages', 'Household'],
      location: 'Multiple locations across Cape Town',
      isOpen: true,
      popularItems: ['Fresh Milk', 'Bread', 'Eggs', 'Chicken', 'Bananas']
    },
    {
      id: 'checkers-1',
      name: 'Checkers',
      description: 'Quality groceries at great prices',
      rating: 4.1,
      deliveryTime: '40-55 min',
      deliveryFee: 30,
      minimumOrder: 120,
      categories: ['Fresh Food', 'Frozen', 'Health & Beauty', 'Baby & Kids', 'Liquor', 'Electronics'],
      location: 'Nationwide delivery available',
      isOpen: true,
      popularItems: ['Fresh Vegetables', 'Yogurt', 'Cereal', 'Rice', 'Cooking Oil']
    },
    {
      id: 'woolworths-1',
      name: 'Woolworths Food',
      description: 'Premium quality food and ingredients',
      rating: 4.5,
      deliveryTime: '50-70 min',
      deliveryFee: 45,
      minimumOrder: 200,
      categories: ['Premium Fresh', 'Organic', 'Ready Meals', 'Wine & Spirits', 'Bakery', 'Deli'],
      location: 'Premium locations in major cities',
      isOpen: true,
      popularItems: ['Organic Vegetables', 'Premium Meat', 'Artisan Bread', 'Wine', 'Ready Meals']
    },
    {
      id: 'spar-1',
      name: 'SPAR',
      description: 'Your neighborhood grocery store',
      rating: 4.0,
      deliveryTime: '35-50 min',
      deliveryFee: 25,
      minimumOrder: 100,
      categories: ['Everyday Essentials', 'Fresh Produce', 'Local Products', 'Snacks', 'Beverages'],
      location: 'Local SPAR stores in your area',
      isOpen: true,
      popularItems: ['Local Produce', 'Biltong', 'Soft Drinks', 'Tinned Goods', 'Cleaning Products']
    }
  ];

  // Mock grocery items for selected store
  const getStoreItems = (storeId: string, category: string = 'all') => {
    const baseItems = [
      { id: '1', name: 'Fresh Milk (2L)', price: 28.99, category: 'Dairy & Eggs', brand: 'Clover', size: '2L' },
      { id: '2', name: 'Brown Bread', price: 15.50, category: 'Bakery', brand: 'Sasko', size: '700g' },
      { id: '3', name: 'Free Range Eggs (18)', price: 45.99, category: 'Dairy & Eggs', brand: 'Nulaid', size: '18 pack' },
      { id: '4', name: 'Bananas', price: 24.99, category: 'Fresh Produce', size: 'per kg' },
      { id: '5', name: 'Chicken Breasts', price: 89.99, category: 'Meat & Fish', size: 'per kg' },
      { id: '6', name: 'Rice (5kg)', price: 65.00, category: 'Pantry', brand: 'Tastic', size: '5kg' },
      { id: '7', name: 'Cooking Oil (750ml)', price: 35.99, category: 'Pantry', brand: 'Sunfoil', size: '750ml' },
      { id: '8', name: 'Tomatoes', price: 18.99, category: 'Fresh Produce', size: 'per kg' },
      { id: '9', name: 'Potatoes (2kg)', price: 22.99, category: 'Fresh Produce', size: '2kg bag' },
      { id: '10', name: 'Greek Yogurt', price: 24.99, category: 'Dairy & Eggs', brand: 'Danone', size: '500g' },
    ];

    return baseItems.filter(item => 
      category === 'all' || item.category === category
    ).filter(item =>
      searchQuery === '' || item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const createGroceryOrderMutation = useMutation({
    mutationFn: async (data: GroceryOrder) => {
      const response = await fetch("/api/grocery-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          customerId: user?.id,
          orderType: 'grocery_delivery',
        }),
      });
      if (!response.ok) throw new Error("Failed to create grocery order");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Grocery Order Placed!",
        description: "Finding a personal shopper for your groceries...",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/grocery-orders"] });
      setLocation("/active-ride");
    },
    onError: () => {
      toast({
        title: "Order Failed",
        description: "Unable to place grocery order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addItemToCart = (item: any) => {
    const existingItem = orderData.items.find(i => i.id === item.id);
    if (existingItem) {
      updateItemQuantity(item.id, existingItem.quantity + 1);
    } else {
      setOrderData(prev => ({
        ...prev,
        items: [...prev.items, { ...item, quantity: 1, notes: '' }]
      }));
    }
    calculateTotal();
  };

  const updateItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setOrderData(prev => ({
        ...prev,
        items: prev.items.filter(item => item.id !== itemId)
      }));
    } else {
      setOrderData(prev => ({
        ...prev,
        items: prev.items.map(item =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      }));
    }
    calculateTotal();
  };

  const calculateTotal = () => {
    const itemsTotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const selectedStore = availableStores.find(store => store.id === orderData.storeId);
    const deliveryFee = selectedStore?.deliveryFee || 0;
    const serviceFee = itemsTotal * 0.05; // 5% service fee

    setOrderData(prev => ({
      ...prev,
      totalAmount: itemsTotal,
      deliveryFee,
      serviceFee
    }));
  };

  const updateOrderData = (field: keyof GroceryOrder, value: any) => {
    setOrderData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to place a grocery order.",
        variant: "destructive",
      });
      setLocation("/auth");
      return;
    }
    
    if (orderData.items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to your cart before placing an order.",
        variant: "destructive",
      });
      return;
    }

    createGroceryOrderMutation.mutate(orderData);
  };

  const selectedStore = availableStores.find(store => store.id === orderData.storeId);
  const storeItems = orderData.storeId ? getStoreItems(orderData.storeId, selectedCategory) : [];

  useEffect(() => {
    calculateTotal();
  }, [orderData.items, orderData.storeId]);

  return (
    <ServicePageLayout 
      title="Grocery Delivery" 
      subtitle="Fresh groceries delivered from your favorite stores"
      backTo="/passenger"
    >
      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center space-x-4">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 1 ? 'bg-green-500 text-white' : 'bg-gray-200'
          }`}>1</div>
          <div className={`w-8 h-1 ${currentStep >= 2 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 2 ? 'bg-green-500 text-white' : 'bg-gray-200'
          }`}>2</div>
          <div className={`w-8 h-1 ${currentStep >= 3 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 3 ? 'bg-green-500 text-white' : 'bg-gray-200'
          }`}>3</div>
        </div>
      </div>

      {currentStep === 1 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Store className="w-5 h-5 mr-2 text-green-600" />
                Choose Your Store
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {availableStores.map((store) => (
                  <div
                    key={store.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      orderData.storeId === store.id
                        ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => updateOrderData("storeId", store.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg">{store.name}</h3>
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm text-gray-600">{store.rating}</span>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{store.description}</p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {store.categories.slice(0, 3).map((category) => (
                            <Badge key={category} variant="secondary" className="text-xs">
                              {category}
                            </Badge>
                          ))}
                          {store.categories.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{store.categories.length - 3} more
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-xs text-gray-600">
                          <div>
                            <Clock className="w-3 h-3 inline mr-1" />
                            {store.deliveryTime}
                          </div>
                          <div>
                            <DollarSign className="w-3 h-3 inline mr-1" />
                            R{store.deliveryFee} delivery
                          </div>
                          <div>
                            Min R{store.minimumOrder}
                          </div>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        orderData.storeId === store.id ? 'border-green-500 bg-green-500' : 'border-gray-300'
                      }`}>
                        {orderData.storeId === store.id && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={() => setCurrentStep(2)}
            className="w-full py-3 text-lg"
            disabled={!orderData.storeId}
          >
            Continue to Shopping →
          </Button>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Store Header */}
          {selectedStore && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg text-green-800">{selectedStore.name}</h3>
                    <p className="text-sm text-green-600">
                      {selectedStore.deliveryTime} • R{selectedStore.deliveryFee} delivery fee
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentStep(1)}
                  >
                    Change Store
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search and Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {selectedStore?.categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {storeItems.map((item) => {
              const cartItem = orderData.items.find(i => i.id === item.id);
              return (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold">{item.name}</h4>
                        {item.brand && (
                          <p className="text-sm text-gray-600">{item.brand}</p>
                        )}
                        {item.size && (
                          <p className="text-xs text-gray-500">{item.size}</p>
                        )}
                        <Badge variant="outline" className="mt-1 text-xs">
                          {item.category}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">R{item.price.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    {cartItem ? (
                      <div className="flex items-center justify-between bg-green-50 p-2 rounded-lg">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQuantity(item.id, cartItem.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="mx-3 font-semibold">{cartItem.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateItemQuantity(item.id, cartItem.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => addItemToCart(item)}
                        className="w-full"
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add to Cart
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Shopping Cart Summary */}
          {orderData.items.length > 0 && (
            <Card className="sticky bottom-4 border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="w-5 h-5 text-green-600" />
                    <span className="font-semibold">{orderData.items.length} items</span>
                  </div>
                  <span className="font-bold text-lg">
                    R{(orderData.totalAmount + orderData.deliveryFee + orderData.serviceFee).toFixed(2)}
                  </span>
                </div>
                <Button 
                  onClick={() => setCurrentStep(3)}
                  className="w-full"
                  disabled={orderData.items.length === 0}
                >
                  Continue to Checkout →
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {currentStep === 3 && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Order Summary */}
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center text-green-800">
                <ShoppingCart className="w-5 h-5 mr-2" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                {orderData.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-sm text-gray-600 ml-2">x{item.quantity}</span>
                    </div>
                    <span className="font-semibold">R{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R{orderData.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee:</span>
                  <span>R{orderData.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee (5%):</span>
                  <span>R{orderData.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-1">
                  <span>Total:</span>
                  <span>R{(orderData.totalAmount + orderData.deliveryFee + orderData.serviceFee).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-green-600" />
                Delivery Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Input
                  id="deliveryAddress"
                  placeholder="Enter your delivery address"
                  value={orderData.deliveryAddress}
                  onChange={(e) => updateOrderData("deliveryAddress", e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="deliveryTime">Delivery Time</Label>
                <Select value={orderData.deliveryTime} onValueChange={(value) => updateOrderData("deliveryTime", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asap">As soon as possible</SelectItem>
                    <SelectItem value="1hour">Within 1 hour</SelectItem>
                    <SelectItem value="2hour">Within 2 hours</SelectItem>
                    <SelectItem value="today">Later today</SelectItem>
                    <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="specialInstructions">Special Instructions for Personal Shopper</Label>
                <Textarea
                  id="specialInstructions"
                  placeholder="Any special requests, substitutions, or instructions for the shopper..."
                  value={orderData.specialInstructions}
                  onChange={(e) => updateOrderData("specialInstructions", e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={orderData.paymentMethod} onValueChange={(value) => updateOrderData("paymentMethod", value)}>
                <SelectTrigger className="py-3 text-lg">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">💵 Cash on Delivery</SelectItem>
                  <SelectItem value="ozow">🏦 Ozow Instant EFT</SelectItem>
                  <SelectItem value="snapscan">📱 SnapScan QR Code</SelectItem>
                  <SelectItem value="payfast">💳 PayFast Card Payment</SelectItem>
                  <SelectItem value="wallet">👛 AfriRide Wallet</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Communication Features */}
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-800">
                <MessageSquare className="w-5 h-5 mr-2" />
                Personal Shopper Communication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-700 mb-2">
                Your personal shopper will:
              </p>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Message you about product availability</li>
                <li>• Send photos of fresh produce for approval</li>
                <li>• Suggest substitutions if items are out of stock</li>
                <li>• Confirm any changes before purchase</li>
                <li>• Provide real-time updates on shopping progress</li>
              </ul>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setCurrentStep(2)}
              className="flex-1 py-3"
            >
              ← Back to Shopping
            </Button>
            <Button 
              type="submit" 
              disabled={createGroceryOrderMutation.isPending || !orderData.deliveryAddress}
              className="flex-1 py-3 text-lg font-semibold"
            >
              {createGroceryOrderMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Placing Order...</span>
                </div>
              ) : (
                `Place Order • R${(orderData.totalAmount + orderData.deliveryFee + orderData.serviceFee).toFixed(2)}`
              )}
            </Button>
          </div>
        </form>
      )}
    </ServicePageLayout>
  );
}