import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Clock, Star, MapPin, Search, Plus, Minus, ShoppingCart, Utensils, Pizza, Coffee, Salad, Truck } from 'lucide-react';
import { Restaurant, MenuItem, FoodOrder } from '@shared/schema';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useToast } from '@/hooks/use-toast';
import { ServicePageLayout, ServiceCard, ServiceButton } from '@/components/service-page-layout';

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

export default function FoodDeliveryPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: restaurants, isLoading: restaurantsLoading } = useQuery({
    queryKey: ['/api/restaurants'],
    enabled: !!user,
  });

  const { data: menuItems, isLoading: menuLoading } = useQuery({
    queryKey: ['/api/menu-items', selectedRestaurant?.id],
    enabled: !!selectedRestaurant,
  });

  const cuisineTypes = [
    { id: 'all', name: 'All Cuisines', icon: Utensils },
    { id: 'south_african', name: 'South African', icon: Utensils },
    { id: 'fast_food', name: 'Fast Food', icon: Pizza },
    { id: 'italian', name: 'Italian', icon: Pizza },
    { id: 'indian', name: 'Indian', icon: Utensils },
    { id: 'chinese', name: 'Chinese', icon: Utensils },
    { id: 'african', name: 'African', icon: Utensils },
    { id: 'continental', name: 'Continental', icon: Coffee },
  ];

  const filteredRestaurants = restaurants?.filter((restaurant: Restaurant) => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCuisine = selectedCuisine === 'all' || restaurant.cuisineType === selectedCuisine;
    return matchesSearch && matchesCuisine && restaurant.isActive;
  }) || [];

  const addToCart = (menuItem: MenuItem) => {
    const existingItem = cart.find(item => item.menuItem.id === menuItem.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.menuItem.id === menuItem.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { menuItem, quantity: 1 }]);
    }
    toast({
      title: "Added to Cart",
      description: `${menuItem.name} added to your cart`,
    });
  };

  const removeFromCart = (menuItemId: number) => {
    const existingItem = cart.find(item => item.menuItem.id === menuItemId);
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map(item => 
        item.menuItem.id === menuItemId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    } else {
      setCart(cart.filter(item => item.menuItem.id !== menuItemId));
    }
  };

  const getCartTotal = () => {
    const subtotal = cart.reduce((total, item) => total + (parseFloat(item.menuItem.price) * item.quantity), 0);
    const deliveryFee = selectedRestaurant?.deliveryFee ? parseFloat(selectedRestaurant.deliveryFee) : 25;
    return subtotal + deliveryFee;
  };

  const getCartSubtotal = () => {
    return cart.reduce((total, item) => total + (parseFloat(item.menuItem.price) * item.quantity), 0);
  };

  const placeOrder = async () => {
    if (!selectedRestaurant || cart.length === 0) return;

    const orderData = {
      customerId: user?.id,
      restaurantId: selectedRestaurant.id,
      items: cart.map(item => ({
        menuItemId: item.menuItem.id,
        quantity: item.quantity,
        price: item.menuItem.price,
        specialInstructions: item.specialInstructions || '',
      })),
      subtotal: getCartSubtotal().toFixed(2),
      deliveryFee: selectedRestaurant.deliveryFee || '25.00',
      totalAmount: getCartTotal().toFixed(2),
      paymentMethod: 'cash',
      orderNumber: `AFR${Date.now()}`,
    };

    try {
      const response = await fetch('/api/food-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        toast({
          title: "Order Placed",
          description: "Your food order has been placed successfully!",
        });
        setCart([]);
        setIsCartOpen(false);
      } else {
        throw new Error('Failed to place order');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (restaurantsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Truck className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading restaurants...</p>
        </div>
      </div>
    );
  }

  return (
    <ServicePageLayout 
      title="Food Delivery" 
      subtitle="Delicious meals delivered to your doorstep"
      icon={<Utensils size={24} color="white" />}
      headerContent={
        <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
          <DialogTrigger asChild>
            <ServiceButton variant="outline" size="sm">
              <ShoppingCart className="h-4 w-4 mr-1" />
              Cart ({cart.length})
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs">
                  {cart.reduce((total, item) => total + item.quantity, 0)}
                </Badge>
              )}
            </ServiceButton>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Your Order</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-96">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Your cart is empty</p>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.menuItem.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex-1">
                        <h4 className="font-medium">{item.menuItem.name}</h4>
                        <p className="text-sm text-gray-600">R{item.menuItem.price}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="outline" onClick={() => updateCartItemQuantity(item.menuItem.id, -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button size="sm" variant="outline" onClick={() => updateCartItemQuantity(item.menuItem.id, 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => removeFromCart(item.menuItem.id)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>R{getCartSubtotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee:</span>
                      <span>R{selectedRestaurant?.deliveryFee || '25.00'}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>R{getCartTotal().toFixed(2)}</span>
                    </div>
                  </div>
                  <Button onClick={placeOrder} className="w-full bg-orange-500 hover:bg-orange-600">
                    Place Order
                  </Button>
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      }
    >
        {/* Search and Filters */}
        <ServiceCard style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', width: '20px', height: '20px' }} />
              <Input
                type="text"
                placeholder="Search restaurants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            <Tabs value={selectedCuisine} onValueChange={setSelectedCuisine}>
              <TabsList style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
                {cuisineTypes.map((cuisine) => (
                  <TabsTrigger key={cuisine.id} value={cuisine.id} style={{ fontSize: '0.875rem' }}>
                    <cuisine.icon size={16} style={{ marginRight: '0.5rem' }} />
                    {cuisine.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </ServiceCard>

        {/* Restaurant Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filteredRestaurants.map((restaurant: Restaurant) => (
            <ServiceCard key={restaurant.id} style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}>
              <div onClick={() => setSelectedRestaurant(restaurant)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: 'bold'
                  }}>
                    {restaurant.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: 0, marginBottom: '0.25rem' }}>
                      {restaurant.name}
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                      {restaurant.address}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Star size={16} style={{ color: '#f59e0b' }} />
                    <span>{restaurant.rating || '4.5'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={16} />
                    <span>{restaurant.estimatedDeliveryTime || '30-45'} min</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Truck size={16} />
                    <span>R{restaurant.deliveryFee || '25'}</span>
                  </div>
                </div>
              </div>
            </ServiceCard>
          ))}
        </div>
      </ServicePageLayout>
    );
  }

  // Rest of the component would continue here with menu items display
}
            <ScrollArea className="h-96">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Your cart is empty</p>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.menuItem.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold">{item.menuItem.name}</h4>
                        <p className="text-sm text-gray-600">R{item.menuItem.price}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.menuItem.id)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCart(item.menuItem)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>R{getCartSubtotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee:</span>
                      <span>R{selectedRestaurant?.deliveryFee || '25.00'}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>R{getCartTotal().toFixed(2)}</span>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-orange-500 hover:bg-orange-600"
                    onClick={placeOrder}
                  >
                    Place Order
                  </Button>
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filter */}
      <div className="mb-6">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          {cuisineTypes.map((cuisine) => (
            <Button
              key={cuisine.id}
              variant={selectedCuisine === cuisine.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCuisine(cuisine.id)}
              className={selectedCuisine === cuisine.id ? "bg-orange-500 hover:bg-orange-600" : ""}
            >
              <cuisine.icon className="h-4 w-4 mr-1" />
              {cuisine.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Restaurant Selection */}
      {!selectedRestaurant ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant: Restaurant) => (
            <Card key={restaurant.id} className="cursor-pointer hover:shadow-lg transition-shadow">
              <div onClick={() => setSelectedRestaurant(restaurant)}>
                <div className="h-48 bg-gradient-to-br from-orange-400 to-orange-600 rounded-t-lg flex items-center justify-center">
                  <Utensils className="h-16 w-16 text-white" />
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {restaurant.name}
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm">{restaurant.rating}</span>
                    </div>
                  </CardTitle>
                  <CardDescription>{restaurant.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {restaurant.estimatedDeliveryTime} mins
                    </div>
                    <div className="flex items-center">
                      <Truck className="h-4 w-4 mr-1" />
                      R{restaurant.deliveryFee} delivery
                    </div>
                  </div>
                  <div className="mt-2">
                    <Badge variant="secondary">{restaurant.cuisineType.replace('_', ' ')}</Badge>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* Menu Items */
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">{selectedRestaurant.name}</h2>
              <p className="text-gray-600">{selectedRestaurant.description}</p>
              <div className="flex items-center mt-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="mr-4">{selectedRestaurant.address}</span>
                <Clock className="h-4 w-4 mr-1" />
                <span>{selectedRestaurant.estimatedDeliveryTime} mins</span>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedRestaurant(null)}
            >
              Back to Restaurants
            </Button>
          </div>

          <Tabs defaultValue="appetizers" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="appetizers">Appetizers</TabsTrigger>
              <TabsTrigger value="mains">Mains</TabsTrigger>
              <TabsTrigger value="sides">Sides</TabsTrigger>
              <TabsTrigger value="desserts">Desserts</TabsTrigger>
              <TabsTrigger value="beverages">Beverages</TabsTrigger>
            </TabsList>

            {['appetizers', 'mains', 'sides', 'desserts', 'beverages'].map((category) => (
              <TabsContent key={category} value={category} className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {menuItems?.filter((item: MenuItem) => item.category === category && item.isAvailable).map((item: MenuItem) => (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          </div>
                          <div className="ml-4 text-right">
                            <p className="font-bold text-orange-600">R{item.price}</p>
                            <Button
                              size="sm"
                              onClick={() => addToCart(item)}
                              className="mt-2 bg-orange-500 hover:bg-orange-600"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{item.preparationTime} mins</span>
                          {item.isVegetarian && <Badge variant="outline" className="text-xs">Vegetarian</Badge>}
                          {item.isVegan && <Badge variant="outline" className="text-xs">Vegan</Badge>}
                          {item.isHalal && <Badge variant="outline" className="text-xs">Halal</Badge>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      )}
    </div>
  );
}