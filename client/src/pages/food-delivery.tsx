import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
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
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: restaurants = [], isLoading: restaurantsLoading } = useQuery({
    queryKey: ['/api/restaurants'],
    enabled: !!user,
  });

  const { data: menuItems = [], isLoading: menuLoading } = useQuery({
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

  const filteredRestaurants = (restaurants as Restaurant[]).filter((restaurant: Restaurant) => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCuisineo = selectedCuisine === 'all' || restaurant.cuisineType === selectedCuisine;
    return matchesSearch && matchesCuisineo && restaurant.isActive;
  });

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
    setCart(cart.filter(item => item.menuItem.id !== menuItemId));
  };

  const getCartSubtotal = () => {
    return cart.reduce((total, item) => total + (parseFloat(item.menuItem.price) * item.quantity), 0);
  };

  const getCartTotal = () => {
    const subtotal = getCartSubtotal();
    const deliveryFee = parseFloat(selectedRestaurant?.deliveryFee || '25.00');
    return subtotal + deliveryFee;
  };

  const placeOrder = async () => {
    if (!selectedRestaurant) return;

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

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <ServicePageLayout 
        title="Food Delivery" 
        subtitle="Order from your favorite restaurants"
        icon={<Utensils size={24} color="white" />}
      >
        <ServiceCard style={{ textAlign: 'center', maxWidth: '400px', margin: '2rem auto' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <Utensils size={48} style={{ color: '#f59e0b', margin: '0 auto 1rem' }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 0.5rem' }}>Login Required</h2>
            <p style={{ color: '#6b7280', margin: 0 }}>Please log in to start ordering delicious food</p>
          </div>
          <ServiceButton onClick={() => navigate('/auth')}>
            Log In to Order
          </ServiceButton>
        </ServiceCard>
      </ServicePageLayout>
    );
  }

  if (restaurantsLoading) {
    return (
      <ServicePageLayout 
        title="Food Delivery" 
        subtitle="Loading restaurants..."
        icon={<Utensils size={24} color="white" />}
      >
        <ServiceCard style={{ textAlign: 'center', padding: '3rem' }}>
          <Truck size={48} style={{ color: '#f59e0b', margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: '#6b7280', margin: 0 }}>Loading restaurants...</p>
        </ServiceCard>
      </ServicePageLayout>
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
            <div style={{ position: 'relative' }}>
              <ServiceButton variant="outline" size="sm">
                <ShoppingCart className="h-4 w-4 mr-1" />
                Cart ({cart.length})
              </ServiceButton>
              {cart.length > 0 && (
                <Badge style={{ 
                  position: 'absolute', 
                  top: '-8px', 
                  right: '-8px', 
                  background: '#ef4444', 
                  color: 'white', 
                  fontSize: '0.75rem',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {cart.reduce((total, item) => total + item.quantity, 0)}
                </Badge>
              )}
            </div>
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
                        <Button size="sm" variant="outline" onClick={() => removeFromCart(item.menuItem.id)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button size="sm" variant="outline" onClick={() => addToCart(item.menuItem)}>
                          <Plus className="h-3 w-3" />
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