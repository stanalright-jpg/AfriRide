import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Search, 
  Clock, 
  Star, 
  ShoppingCart,
  Truck,
  Filter,
  Heart,
  AlertCircle,
  Check,
  Phone,
  Store
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocation } from "wouter";
import type { GroceryStore } from "@shared/schema";

interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
}

function GroceryDeliveryPage() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStoreType, setSelectedStoreType] = useState<string>("all");
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string>("");
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Get user's location
  useEffect(() => {
    const getUserLocation = async () => {
      setIsLocationLoading(true);
      if ("geolocation" in navigator) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 300000
            });
          });
          
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            city: "Your Location"
          });
          setLocationError("");
        } catch (error) {
          console.error("Location error:", error);
          setLocationError("Could not get your location. Showing all stores.");
          // Fallback to Johannesburg coordinates
          setUserLocation({
            latitude: -26.2041,
            longitude: 28.0473,
            city: "Johannesburg"
          });
        }
      } else {
        setLocationError("Location not supported. Showing all stores.");
        setUserLocation({
          latitude: -26.2041,
          longitude: 28.0473,
          city: "Johannesburg"
        });
      }
      setIsLocationLoading(false);
    };

    getUserLocation();
  }, []);

  // Fetch grocery stores
  const { data: stores, isLoading: storesLoading, error: storesError } = useQuery({
    queryKey: ["/api/grocery/stores", debouncedSearchTerm, selectedStoreType],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
    enabled: true
  });

  const filteredStores = (stores as GroceryStore[] | undefined)?.filter((store: GroceryStore) => {
    const matchesSearch = !debouncedSearchTerm || 
      store.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    
    const matchesType = selectedStoreType === "all" || store.storeType === selectedStoreType;
    
    return matchesSearch && matchesType && store.isActive;
  }) || [];

  const storeTypes = [
    { value: "all", label: "All Stores" },
    { value: "supermarket", label: "Supermarkets" },
    { value: "convenience", label: "Convenience" },
    { value: "organic", label: "Organic" },
    { value: "pharmacy", label: "Pharmacy" }
  ];

  const handleStoreSelect = (store: GroceryStore) => {
    navigate(`/grocery-store/${store.id}`);
  };

  const formatDeliveryTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) return `${hours}h`;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getChainLogo = (chainId: string | null) => {
    switch (chainId) {
      case 'PNP': return '🍊'; // Pick n Pay orange theme
      case 'CHECKERS': return '🔲'; // Checkers square logo
      case 'WOOLWORTHS': return '🍃'; // Woolworths green/fresh theme
      case 'SPAR': return '🌲'; // SPAR tree logo
      default: return '🏪'; // Generic store
    }
  };

  const isLoading = storesLoading || isLocationLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* SEO Metadata */}
      <div style={{ display: 'none' }}>
        <title>Grocery Delivery - AfriRide | Order from Top South African Stores</title>
        <meta name="description" content="Order groceries from Pick n Pay, Checkers, Woolworths & SPAR. Fast delivery across South Africa. Fresh produce, household essentials & more." />
      </div>

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <ShoppingCart className="w-8 h-8 text-green-600" />
                Grocery Delivery
              </h1>
              <p className="text-gray-600 mt-2">
                Order essentials from your nearest grocery store and get them delivered to your doorstep
              </p>
            </div>
            {userLocation && (
              <div className="text-right">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  {userLocation.city}
                </div>
                {locationError && (
                  <div className="text-xs text-amber-600 mt-1">
                    {locationError}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search stores or items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-3"
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              {storeTypes.map((type) => (
                <Button
                  key={type.value}
                  variant={selectedStoreType === type.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedStoreType(type.value)}
                  className={selectedStoreType === type.value ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : storesError ? (
          <Card className="text-center py-12">
            <CardContent>
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Unable to load stores</h3>
              <p className="text-gray-600 mb-4">Please check your connection and try again</p>
              <Button onClick={() => window.location.reload()} className="bg-green-600 hover:bg-green-700">
                Try Again
              </Button>
            </CardContent>
          </Card>
        ) : filteredStores.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {debouncedSearchTerm ? "No stores found" : "No stores available"}
              </h3>
              <p className="text-gray-600 mb-4">
                {debouncedSearchTerm 
                  ? `No stores match "${debouncedSearchTerm}" in your area`
                  : "No grocery stores are currently available in your area"}
              </p>
              {debouncedSearchTerm && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchTerm("")}
                  className="border-green-600 text-green-600 hover:bg-green-50"
                >
                  Clear search
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Results count */}
            <div className="mb-6">
              <p className="text-gray-600">
                {filteredStores.length} store{filteredStores.length !== 1 ? 's' : ''} 
                {debouncedSearchTerm && ` matching "${debouncedSearchTerm}"`}
                {userLocation && ` near ${userLocation.city}`}
              </p>
            </div>

            {/* Store Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStores.map((store: GroceryStore) => (
                <Card 
                  key={store.id} 
                  className="hover:shadow-lg transition-all duration-200 cursor-pointer group border border-gray-200 hover:border-green-300"
                  onClick={() => handleStoreSelect(store)}
                >
                  <CardContent className="p-6">
                    {/* Store Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{getChainLogo(store.chainId)}</div>
                        <div>
                          <h3 className="font-semibold text-lg group-hover:text-green-600 transition-colors">
                            {store.name}
                          </h3>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{store.rating}</span>
                            <span className="text-xs text-gray-500">({store.totalRatings})</span>
                          </div>
                        </div>
                      </div>
                      
                      {store.storeType && (
                        <Badge variant="secondary" className="text-xs">
                          {store.storeType}
                        </Badge>
                      )}
                    </div>

                    {/* Store Info */}
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                        <span className="text-sm text-gray-600">{store.address}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {formatDeliveryTime(store.estimatedDeliveryTime || 45)} delivery
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          R{store.deliveryFee} delivery fee
                        </span>
                      </div>
                      
                      {store.freeDeliveryThreshold && (
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-600">
                            Free delivery over R{store.freeDeliveryThreshold}
                          </span>
                        </div>
                      )}
                    </div>

                    <Separator className="my-4" />

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStoreSelect(store);
                        }}
                      >
                        Start Order
                      </Button>
                      
                      {store.phone && (
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`tel:${store.phone}`);
                          }}
                        >
                          <Phone className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* How it works section */}
            <Card className="mt-12 bg-gradient-to-r from-green-600 to-blue-600 text-white">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-6 text-center">How Grocery Delivery Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ShoppingCart className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold mb-2">Choose Store & Shop</h3>
                    <p className="text-sm opacity-90">Browse products from your favorite stores and add items to your cart</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Truck className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold mb-2">Personal Shopper</h3>
                    <p className="text-sm opacity-90">A trained shopper picks your items and handles any substitutions</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MapPin className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold mb-2">Fast Delivery</h3>
                    <p className="text-sm opacity-90">Get fresh groceries delivered to your door in under an hour</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

export default GroceryDeliveryPage;