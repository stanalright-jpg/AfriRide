import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, Star, Clock, Plus, Minus, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/simple-context";
import { useLanguage } from "@/contexts/simple-context";

// Mock data for restaurants
const mockRestaurants = [
  {
    id: 1,
    name: "Mama's Kitchen",
    description: "Authentic South African cuisine",
    imageUrl: "/api/placeholder/300/200",
    rating: 4.5,
    deliveryTime: "25-35 min",
    deliveryFee: "R15.00",
    minimumOrder: "R50.00",
    categories: ["Traditional", "Braai"]
  },
  {
    id: 2,
    name: "Pizza Palace",
    description: "Fresh wood-fired pizzas",
    imageUrl: "/api/placeholder/300/200",
    rating: 4.2,
    deliveryTime: "20-30 min",
    deliveryFee: "R12.00",
    minimumOrder: "R80.00",
    categories: ["Pizza", "Italian"]
  },
  {
    id: 3,
    name: "Burger Junction",
    description: "Gourmet burgers and fries",
    imageUrl: "/api/placeholder/300/200",
    rating: 4.7,
    deliveryTime: "15-25 min",
    deliveryFee: "R18.00",
    minimumOrder: "R60.00",
    categories: ["Burgers", "Fast Food"]
  }
];

const mockMenuItems = [
  {
    id: 1,
    restaurantId: 1,
    name: "Boerewors & Pap",
    description: "Traditional South African sausage with maize meal",
    price: "R85.00",
    category: "Main Course",
    imageUrl: "/api/placeholder/200/150"
  },
  {
    id: 2,
    restaurantId: 1,
    name: "Bunny Chow",
    description: "Curry served in a hollowed-out bread loaf",
    price: "R65.00",
    category: "Main Course",
    imageUrl: "/api/placeholder/200/150"
  },
  {
    id: 3,
    restaurantId: 2,
    name: "Margherita Pizza",
    description: "Fresh mozzarella, tomato sauce, and basil",
    price: "R120.00",
    category: "Pizza",
    imageUrl: "/api/placeholder/200/150"
  }
];

export default function FoodDelivery() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedRestaurant, setSelectedRestaurant] = useState<number | null>(null);
  const [cart, setCart] = useState<{[key: number]: number}>({});
  const [searchQuery, setSearchQuery] = useState("");

  const addToCart = (itemId: number) => {
    setCart(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId] -= 1;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = mockMenuItems.find(item => item.id === parseInt(itemId));
      if (item) {
        return total + (parseFloat(item.price.replace('R', '')) * quantity);
      }
      return total;
    }, 0);
  };

  const getCartItemCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  };

  if (selectedRestaurant) {
    const restaurant = mockRestaurants.find(r => r.id === selectedRestaurant);
    const menuItems = mockMenuItems.filter(item => item.restaurantId === selectedRestaurant);

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-white shadow-sm px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedRestaurant(null)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">{restaurant?.name}</h1>
              <p className="text-sm text-gray-600">{restaurant?.description}</p>
            </div>
          </div>
        </div>

        {/* Restaurant Info */}
        <div className="px-6 py-4 bg-white mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>{restaurant?.rating}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{restaurant?.deliveryTime}</span>
            </div>
            <span>Delivery: {restaurant?.deliveryFee}</span>
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-6">
          <h2 className="text-lg font-semibold mb-4">Menu</h2>
          <div className="space-y-4">
            {menuItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0">
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-full object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui' font-size='12' fill='%236b7280'%3EFood%3C/text%3E%3C/svg%3E";
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      <p className="font-bold text-lg">{item.price}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {cart[item.id] ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded">
                            {cart[item.id]}
                          </span>
                          <Button
                            size="sm"
                            onClick={() => addToCart(item.id)}
                            className="bg-orange-500 hover:bg-orange-600"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => addToCart(item.id)}
                          className="bg-orange-500 hover:bg-orange-600"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cart Summary */}
        {getCartItemCount() > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600"
              onClick={() => setLocation("/food-checkout")}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Checkout ({getCartItemCount()} items) - R{getCartTotal().toFixed(2)}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/service-selection")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Food Delivery</h1>
            <p className="text-sm text-gray-600">Order from local restaurants</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 py-4 bg-white mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search restaurants or cuisines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="px-6 mb-6">
        <div className="flex space-x-2 overflow-x-auto">
          {["All", "Traditional", "Pizza", "Burgers", "Indian", "Chinese"].map((category) => (
            <Badge key={category} variant="outline" className="whitespace-nowrap">
              {category}
            </Badge>
          ))}
        </div>
      </div>

      {/* Restaurants */}
      <div className="px-6">
        <h2 className="text-lg font-semibold mb-4">Popular Restaurants</h2>
        <div className="space-y-4">
          {mockRestaurants.map((restaurant) => (
            <Card 
              key={restaurant.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedRestaurant(restaurant.id)}
            >
              <CardContent className="p-4">
                <div className="flex space-x-4">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0">
                    <img 
                      src={restaurant.imageUrl} 
                      alt={restaurant.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui' font-size='14' fill='%236b7280'%3ERestaurant%3C/text%3E%3C/svg%3E";
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{restaurant.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span>{restaurant.rating}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{restaurant.deliveryTime}</span>
                      </div>
                      <span>Delivery: {restaurant.deliveryFee}</span>
                    </div>
                    <div className="flex space-x-2 mt-2">
                      {restaurant.categories.map((category) => (
                        <Badge key={category} variant="secondary" className="text-xs">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}