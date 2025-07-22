import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NotificationBell } from "@/components/notification-bell";
import { User, Bell, Settings, Car, Clock, Home, History, UserIcon, Headphones, Star, Smartphone, Banknote, GraduationCap, Calendar, UtensilsCrossed, Package, Truck, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useCountry } from "@/components/country-selector";
import { formatCurrency } from "@/lib/currency";
import { useQuery } from "@tanstack/react-query";
import { MapContainer } from "@/components/map-container";
import { HeatmapContainer } from "@/components/heatmap-container";
import { EmergencyButton } from "@/components/emergency-button";
import { TripSharing } from "@/components/trip-sharing";

export default function PassengerDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { selectedCountry } = useCountry();

  const { data: recentTrips = [] } = useQuery({
    queryKey: ["/api/rides/passenger", user?.id],
    enabled: !!user?.id,
  });

  const { data: activeRide } = useQuery({
    queryKey: ["/api/rides/passenger", user?.id, "active"],
    enabled: !!user?.id,
    refetchInterval: 5000, // Poll every 5 seconds
  });

  if (activeRide) {
    setLocation("/active-ride");
    return null;
  }

  return (
    <div className="min-h-screen bg-white pb-16 sm:pb-20">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <User className="text-white w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">{user?.name || "John Doe"}</p>
              <p className="text-white/80 text-sm">{t("goodMorning")}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <NotificationBell />
            <Button size="sm" variant="ghost" className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30">
              <Settings className="text-white w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-4 bg-gray-50">
        <div className="grid grid-cols-2 gap-4">
          <Button 
            onClick={() => setLocation("/ride-request")}
            className="bg-orange-500 text-white p-4 rounded-xl text-center shadow-lg hover:bg-orange-600 transition-colors h-auto"
          >
            <div>
              <Car className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">{t("requestRide")}</p>
            </div>
          </Button>
          <Button 
            onClick={() => setLocation("/live-chat")}
            variant="outline"
            className="bg-white text-orange-500 p-4 rounded-xl text-center shadow-lg border-2 border-orange-500 hover:bg-orange-50 transition-colors h-auto"
          >
            <div>
              <Settings className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">Support</p>
            </div>
          </Button>
        </div>
      </div>

      {/* Service Categories */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">🌟 AfriRide Services</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Button 
            onClick={() => setLocation("/food-delivery")}
            variant="outline"
            className="bg-white text-orange-500 p-4 rounded-xl text-center shadow-lg border-2 border-orange-200 hover:bg-orange-50 transition-colors h-auto"
          >
            <div>
              <UtensilsCrossed className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">Food Delivery</p>
              <p className="text-xs text-gray-500">Order from restaurants</p>
            </div>
          </Button>
          <Button 
            onClick={() => setLocation("/grocery-delivery")}
            variant="outline"
            className="bg-white text-green-600 p-4 rounded-xl text-center shadow-lg border-2 border-green-200 hover:bg-green-50 transition-colors h-auto"
          >
            <div>
              <ShoppingCart className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">Grocery Delivery</p>
              <p className="text-xs text-gray-500">Fresh groceries delivered</p>
            </div>
          </Button>
          <Button 
            onClick={() => setLocation("/parcel-delivery")}
            variant="outline"
            className="bg-white text-orange-500 p-4 rounded-xl text-center shadow-lg border-2 border-orange-200 hover:bg-orange-50 transition-colors h-auto"
          >
            <div>
              <Package className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">Parcel Delivery</p>
              <p className="text-xs text-gray-500">Send packages</p>
            </div>
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div className="px-6 py-4">
        <MapContainer />
      </div>

      {/* Heatmap for Busy Zones */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t("busyAreas")}</h3>
        <HeatmapContainer height="h-48" showLegend={false} />
      </div>

      {/* Recent Trips */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t("recentTrips")}</h3>
        <div className="space-y-3">
          {recentTrips.length > 0 ? (
            recentTrips.slice(0, 3).map((trip: any) => (
              <Card key={trip.id} className="shadow-md border border-gray-100">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                        <Car className="text-white w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {trip.dropoffLocation?.address || "Recent trip"}
                        </p>
                        <p className="text-gray-500 text-sm">
                          {new Date(trip.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-orange-500">
                        {formatCurrency(trip.fare, selectedCountry?.id || 'za')}
                      </p>
                      <div className="flex items-center">
                        <Star className="text-yellow-400 w-4 h-4 mr-1" />
                        <span className="text-sm text-gray-600">4.8</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-md border border-gray-100">
              <CardContent className="p-4">
                <div className="text-center py-8">
                  <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No recent trips yet</p>
                  <p className="text-gray-400 text-sm">Start your first ride with AfriRide!</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="px-6 py-4 pb-24">
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t("paymentMethods")}</h3>
        <div className="space-y-3">
          <Card className="shadow-md border border-gray-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Smartphone className="text-green-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">AfriRide Wallet</p>
                    <p className="text-gray-500 text-sm">**** **** **** 1234</p>
                  </div>
                </div>
                <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-md border border-gray-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <Banknote className="text-gray-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{t("cash")}</p>
                    <p className="text-gray-500 text-sm">Pay after ride</p>
                  </div>
                </div>
                <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setLocation("/scholar-rides")}
            className="h-16 bg-blue-500 hover:bg-blue-600 text-white flex flex-col items-center justify-center space-y-1"
          >
            <GraduationCap className="w-5 h-5" />
            <span className="text-sm font-medium">Scholar Rides</span>
          </Button>
          <Button
            onClick={() => setLocation("/subscription-packages")}
            className="h-16 bg-purple-500 hover:bg-purple-600 text-white flex flex-col items-center justify-center space-y-1"
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm font-medium">Packages</span>
          </Button>
        </div>
      </div>

      {/* Emergency Features */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Safety & Security</h3>
        <EmergencyButton />
      </div>

      {/* Trip Sharing */}
      <div className="px-6 py-4">
        <TripSharing />
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom z-50">
        <div className="max-w-screen-sm mx-auto px-4 sm:px-6 py-2 sm:py-4">
          <div className="flex justify-around items-center">
            <Button 
              variant="ghost" 
              className="text-orange-500 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/passenger")}
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("home")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-orange-500 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/ride-history")}
            >
              <History className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("history")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-orange-500 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/profile")}
            >
              <UserIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("profile")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-orange-500 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/live-chat")}
            >
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("support")}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
