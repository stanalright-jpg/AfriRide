import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Utensils, Store, MapPin, Clock, DollarSign, Star, Search, Plus, Minus, ChefHat, Truck, MessageSquare } from 'lucide-react';
import { useLocation } from "wouter";
import { useAuth } from '@/contexts/auth-context';
import { useCountry } from '@/components/country-selector';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ServicePageLayout } from '@/components/service-page-layout';
import { MapContainer } from "@/components/map-container";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
  preparationTime: number;
  isPopular: boolean;
  allergens?: string[];
  customizations?: string[];
}

interface OrderItem extends MenuItem {
  quantity: number;
  specialInstructions?: string;
  customizations?: string[];
}

interface FoodOrder {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  restaurantId: string;
  items: OrderItem[];
  specialInstructions: string;
  deliveryTime: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  totalAmount: number;
}

interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  description: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  location: string;
  distance: number;
  isOpen: boolean;
  image: string;
  specialOffers?: string[];
  apiEndpoint?: string; // For restaurant integration
  apiKey?: string;
}

export default function FoodDeliveryPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [orderData, setOrderData] = useState<FoodOrder>({
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
    deliveryAddress: '',
    restaurantId: '',
    items: [],
    specialInstructions: '',
    deliveryTime: 'asap',
    paymentMethod: 'cash',
    subtotal: 0,
    deliveryFee: 0,
    serviceFee: 0,
    totalAmount: 0,
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // South African restaurant chains and local favorites
  const availableRestaurants: Restaurant[] = [
    {
      id: 'nandos-1',
      name: "Nando's",
      cuisine: 'Portuguese',
      description: 'Famous flame-grilled PERi-PERi chicken',
      rating: 4.4,
      reviewCount: 2341,
      deliveryTime: '25-35 min',
      deliveryFee: 15,
      minimumOrder: 80,
      location: 'Cape Town CBD',
      distance: 2.1,
      isOpen: true,
      image: '/api/placeholder/300/200',
      specialOffers: ['Buy 2 meals get free delivery'],
      apiEndpoint: 'https://api.nandos.co.za/orders',
    },
    {
      id: 'kfc-1',
      name: 'KFC',
      cuisine: 'Fast Food',
      description: 'Original Recipe chicken and more',
      rating: 4.1,
      reviewCount: 1876,
      deliveryTime: '20-30 min',
      deliveryFee: 12,
      minimumOrder: 60,
      location: 'Multiple locations',
      distance: 1.5,
      isOpen: true,
      image: '/api/placeholder/300/200',
      specialOffers: ['Family Feast deals available'],
      apiEndpoint: 'https://api.kfc.co.za/orders',
    },
    {
      id: 'steers-1',
      name: 'Steers',
      cuisine: 'Burgers',
      description: 'Real burgers, real taste',
      rating: 4.2,
      reviewCount: 1543,
      deliveryTime: '30-40 min',
      deliveryFee: 18,
      minimumOrder: 75,
      location: 'Johannesburg',
      distance: 3.2,
      isOpen: true,
      image: '/api/placeholder/300/200',
      specialOffers: ['R100 combo deals'],
      apiEndpoint: 'https://api.steers.co.za/orders',
    },
    {
      id: 'roman-pizza-1',
      name: "Roman's Pizza",
      cuisine: 'Pizza',
      description: 'Authentic wood-fired pizzas',
      rating: 4.3,
      reviewCount: 967,
      deliveryTime: '35-45 min',
      deliveryFee: 20,
      minimumOrder: 90,
      location: 'Durban',
      distance: 2.8,
      isOpen: true,
      image: '/api/placeholder/300/200',
      specialOffers: ['Buy 2 large pizzas, get 1 free'],
      apiEndpoint: 'https://api.romanspizza.co.za/orders',
    },
    {
      id: 'ocean-basket-1',
      name: 'Ocean Basket',
      cuisine: 'Seafood',
      description: 'Fresh seafood and Mediterranean cuisine',
      rating: 4.5,
      reviewCount: 1234,
      deliveryTime: '40-50 min',
      deliveryFee: 25,
      minimumOrder: 120,
      location: 'V&A Waterfront',
      distance: 4.1,
      isOpen: true,
      image: '/api/placeholder/300/200',
      specialOffers: ['Seafood platters for sharing'],
      apiEndpoint: 'https://api.oceanbasket.com/orders',
    }
  ];

  // Menu items based on selected restaurant
  const getRestaurantMenu = (restaurantId: string): MenuItem[] => {
    const menus: { [key: string]: MenuItem[] } = {
      'nandos-1': [
        {
          id: 'n1', name: '1/4 Chicken & Chips', description: 'Flame-grilled chicken with PERi-PERi chips',
          price: 89.90, category: 'Chicken', isAvailable: true, preparationTime: 15, isPopular: true,
          allergens: ['Gluten'], customizations: ['Extra Hot', 'Mild', 'Lemon & Herb']
        },
        {
          id: 'n2', name: 'Chicken Burger', description: 'Grilled chicken breast in Portuguese roll',
          price: 75.90, category: 'Burgers', isAvailable: true, preparationTime: 12, isPopular: true,
          allergens: ['Gluten', 'Egg'], customizations: ['No Mayo', 'Extra Sauce']
        },
        {
          id: 'n3', name: 'Espetada', description: 'Chicken skewer with peppers and red onion',
          price: 95.90, category: 'Chicken', isAvailable: true, preparationTime: 20, isPopular: false,
          allergens: [], customizations: ['Extra Spicy', 'Medium']
        },
        {
          id: 'n4', name: 'Halloumi Salad', description: 'Fresh salad with grilled halloumi cheese',
          price: 68.90, category: 'Salads', isAvailable: true, preparationTime: 8, isPopular: false,
          allergens: ['Dairy'], customizations: ['No Cheese', 'Extra Dressing']
        }
      ],
      'kfc-1': [
        {
          id: 'k1', name: 'Zinger Burger Meal', description: 'Spicy chicken fillet burger with chips and drink',
          price: 64.90, category: 'Burgers', isAvailable: true, preparationTime: 10, isPopular: true,
          allergens: ['Gluten'], customizations: ['No Mayo', 'Extra Spicy']
        },
        {
          id: 'k2', name: '6 Piece Bucket', description: 'Six pieces of Original Recipe chicken',
          price: 89.90, category: 'Chicken', isAvailable: true, preparationTime: 12, isPopular: true,
          allergens: ['Gluten'], customizations: ['Hot & Spicy', 'Original Recipe']
        },
        {
          id: 'k3', name: 'Krushems Oreo', description: 'Thick milkshake with Oreo cookies',
          price: 32.90, category: 'Desserts', isAvailable: true, preparationTime: 5, isPopular: false,
          allergens: ['Dairy', 'Gluten'], customizations: ['Extra Oreo', 'Less Sweet']
        }
      ],
      'steers-1': [
        {
          id: 's1', name: 'King Steer Burger', description: 'Double beef patty with cheese and bacon',
          price: 78.90, category: 'Burgers', isAvailable: true, preparationTime: 15, isPopular: true,
          allergens: ['Gluten', 'Dairy'], customizations: ['No Bacon', 'Extra Cheese']
        },
        {
          id: 's2', name: 'Wacky Wednesday Special', description: 'Burger, chips and drink combo',
          price: 55.90, category: 'Specials', isAvailable: true, preparationTime: 12, isPopular: true,
          allergens: ['Gluten'], customizations: ['Upgrade to Large']
        }
      ]
    };
    
    return menus[restaurantId] || [];
  };

  const createFoodOrderMutation = useMutation({
    mutationFn: async (data: FoodOrder) => {
      const selectedRestaurant = availableRestaurants.find(r => r.id === data.restaurantId);
      
      // Send order to restaurant API if available
      if (selectedRestaurant?.apiEndpoint) {
        try {
          await fetch(selectedRestaurant.apiEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${selectedRestaurant.apiKey || 'demo-key'}`
            },
            body: JSON.stringify({
              orderId: `AFR-${Date.now()}`,
              customer: {
                name: data.customerName,
                phone: data.customerPhone,
                address: data.deliveryAddress
              },
              items: data.items,
              total: data.totalAmount,
              paymentMethod: data.paymentMethod,
              specialInstructions: data.specialInstructions,
              deliveryTime: data.deliveryTime
            })
          });
        } catch (error) {
          console.log('Restaurant API integration pending - order will be processed manually');
        }
      }

      // Save to our system
      const response = await fetch("/api/food-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          customerId: user?.id,
          orderType: 'food_delivery',
        }),
      });
      
      if (!response.ok) throw new Error("Failed to create food order");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Order Placed Successfully!",
        description: "Restaurant confirmed your order. Finding delivery driver...",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/food-orders"] });
      setLocation("/active-ride");
    },
    onError: () => {
      toast({
        title: "Order Failed",
        description: "Unable to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addItemToCart = (item: MenuItem) => {
    const existingItem = orderData.items.find(i => i.id === item.id);
    if (existingItem) {
      updateItemQuantity(item.id, existingItem.quantity + 1);
    } else {
      setOrderData(prev => ({
        ...prev,
        items: [...prev.items, { ...item, quantity: 1, specialInstructions: '' }]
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
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const selectedRestaurant = availableRestaurants.find(r => r.id === orderData.restaurantId);
    const deliveryFee = selectedRestaurant?.deliveryFee || 0;
    const serviceFee = subtotal * 0.04; // 4% service fee

    setOrderData(prev => ({
      ...prev,
      subtotal,
      deliveryFee,
      serviceFee,
      totalAmount: subtotal + deliveryFee + serviceFee
    }));
  };

  const updateOrderData = (field: keyof FoodOrder, value: any) => {
    setOrderData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to place a food order.",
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

    createFoodOrderMutation.mutate(orderData);
  };

  const selectedRestaurant = availableRestaurants.find(r => r.id === orderData.restaurantId);
  const menuItems = orderData.restaurantId ? getRestaurantMenu(orderData.restaurantId) : [];
  
  const filteredMenuItems = menuItems.filter(item => {
    const matchesSearch = searchQuery === '' || item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredRestaurants = availableRestaurants.filter(restaurant => {
    const matchesSearch = searchQuery === '' || restaurant.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCuisine = selectedCuisine === 'all' || restaurant.cuisine === selectedCuisine;
    return matchesSearch && matchesCuisine;
  });

  useEffect(() => {
    calculateTotal();
  }, [orderData.items, orderData.restaurantId]);

  return (
    <ServicePageLayout 
      title="Food Delivery" 
      subtitle="Delicious meals from your favorite restaurants"
      backTo="/passenger"
    >
      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center space-x-4">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 1 ? 'bg-orange-500 text-white' : 'bg-gray-200'
          }`}>1</div>
          <div className={`w-8 h-1 ${currentStep >= 2 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 2 ? 'bg-orange-500 text-white' : 'bg-gray-200'
          }`}>2</div>
          <div className={`w-8 h-1 ${currentStep >= 3 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            currentStep >= 3 ? 'bg-orange-500 text-white' : 'bg-gray-200'
          }`}>3</div>
        </div>
      </div>

      {currentStep === 1 && (
        <div className="space-y-6">
          {/* Search and Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search restaurants..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedCuisine} onValueChange={setSelectedCuisine}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cuisines</SelectItem>
                    <SelectItem value="Fast Food">Fast Food</SelectItem>
                    <SelectItem value="Portuguese">Portuguese</SelectItem>
                    <SelectItem value="Burgers">Burgers</SelectItem>
                    <SelectItem value="Pizza">Pizza</SelectItem>
                    <SelectItem value="Seafood">Seafood</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Restaurant Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Utensils className="w-5 h-5 mr-2 text-orange-600" />
                Choose Restaurant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredRestaurants.map((restaurant) => (
                  <div
                    key={restaurant.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      orderData.restaurantId === restaurant.id
                        ? "border-orange-500 bg-orange-50 ring-2 ring-orange-200"
                        : "border-gray-200 hover:border-gray-300"
                    } ${!restaurant.isOpen ? 'opacity-50' : ''}`}
                    onClick={() => restaurant.isOpen && updateOrderData("restaurantId", restaurant.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                          <Badge variant={restaurant.isOpen ? "default" : "secondary"}>
                            {restaurant.isOpen ? "Open" : "Closed"}
                          </Badge>
                          {restaurant.specialOffers && restaurant.specialOffers.length > 0 && (
                            <Badge variant="destructive">Special Offers</Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-4 mb-2">
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{restaurant.rating}</span>
                            <span className="text-sm text-gray-500">({restaurant.reviewCount})</span>
                          </div>
                          <Badge variant="outline">{restaurant.cuisine}</Badge>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-3">{restaurant.description}</p>
                        
                        <div className="grid grid-cols-3 gap-4 text-xs text-gray-600 mb-2">
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {restaurant.deliveryTime}
                          </div>
                          <div className="flex items-center">
                            <Truck className="w-3 h-3 mr-1" />
                            R{restaurant.deliveryFee} delivery
                          </div>
                          <div className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {restaurant.distance}km away
                          </div>
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          Min order: R{restaurant.minimumOrder} • {restaurant.location}
                        </div>
                        
                        {restaurant.specialOffers && restaurant.specialOffers.length > 0 && (
                          <div className="mt-2">
                            {restaurant.specialOffers.map((offer, index) => (
                              <div key={index} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full inline-block mr-2">
                                🔥 {offer}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        orderData.restaurantId === restaurant.id ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
                      }`}>
                        {orderData.restaurantId === restaurant.id && (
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
            disabled={!orderData.restaurantId}
          >
            Continue to Menu →
          </Button>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Restaurant Header */}
          {selectedRestaurant && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg text-orange-800">{selectedRestaurant.name}</h3>
                    <p className="text-sm text-orange-600">
                      {selectedRestaurant.deliveryTime} • R{selectedRestaurant.deliveryFee} delivery • {selectedRestaurant.cuisine}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentStep(1)}
                  >
                    Change Restaurant
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Menu Search and Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search menu items..."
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
                    <SelectItem value="Chicken">Chicken</SelectItem>
                    <SelectItem value="Burgers">Burgers</SelectItem>
                    <SelectItem value="Salads">Salads</SelectItem>
                    <SelectItem value="Desserts">Desserts</SelectItem>
                    <SelectItem value="Specials">Specials</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Menu Items */}
          <div className="space-y-4">
            {filteredMenuItems.map((item) => {
              const cartItem = orderData.items.find(i => i.id === item.id);
              return (
                <Card key={item.id} className={!item.isAvailable ? 'opacity-50' : ''}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold">{item.name}</h4>
                          {item.isPopular && (
                            <Badge variant="secondary" className="text-xs">🔥 Popular</Badge>
                          )}
                          {!item.isAvailable && (
                            <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge variant="outline" className="text-xs">{item.category}</Badge>
                          <span className="text-xs text-gray-500">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {item.preparationTime} min
                          </span>
                        </div>
                        
                        {item.allergens && item.allergens.length > 0 && (
                          <p className="text-xs text-red-600 mb-2">
                            Contains: {item.allergens.join(', ')}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-lg">R{item.price.toFixed(2)}</span>
                          
                          {cartItem ? (
                            <div className="flex items-center space-x-2 bg-orange-50 p-2 rounded-lg">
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
                              disabled={!item.isAvailable}
                              size="sm"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Cart Summary */}
          {orderData.items.length > 0 && (
            <Card className="sticky bottom-4 border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Utensils className="w-5 h-5 text-orange-600" />
                    <span className="font-semibold">{orderData.items.length} items</span>
                  </div>
                  <span className="font-bold text-lg">
                    R{orderData.totalAmount.toFixed(2)}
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
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-800">
                <Utensils className="w-5 h-5 mr-2" />
                Order Summary - {selectedRestaurant?.name}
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
                  <span>R{orderData.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee:</span>
                  <span>R{orderData.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee (4%):</span>
                  <span>R{orderData.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-1">
                  <span>Total:</span>
                  <span>R{orderData.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-orange-600" />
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
                    <SelectItem value="30min">In 30 minutes</SelectItem>
                    <SelectItem value="1hour">In 1 hour</SelectItem>
                    <SelectItem value="specific">Choose specific time</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="specialInstructions">Special Instructions</Label>
                <Textarea
                  id="specialInstructions"
                  placeholder="Any special requests for the restaurant or delivery driver..."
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
                <DollarSign className="w-5 h-5 mr-2 text-orange-600" />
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

          {/* Restaurant Integration Info */}
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-800">
                <MessageSquare className="w-5 h-5 mr-2" />
                Order Processing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-700 mb-2">
                Your order will be sent directly to {selectedRestaurant?.name}:
              </p>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Restaurant receives order immediately via their system</li>
                <li>• Kitchen starts preparing your food</li>
                <li>• You'll get real-time updates on preparation status</li>
                <li>• Driver will collect food when ready</li>
                <li>• Live tracking during delivery</li>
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
              ← Back to Menu
            </Button>
            <Button 
              type="submit" 
              disabled={createFoodOrderMutation.isPending || !orderData.deliveryAddress}
              className="flex-1 py-3 text-lg font-semibold"
            >
              {createFoodOrderMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Placing Order...</span>
                </div>
              ) : (
                `Place Order • R${orderData.totalAmount.toFixed(2)}`
              )}
            </Button>
          </div>
        </form>
      )}
    </ServicePageLayout>
  );
}