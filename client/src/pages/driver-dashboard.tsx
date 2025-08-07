import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NotificationBell } from "@/components/notification-bell";
import { UserCheck, Settings, Car, Star, BarChart3, Wallet, Gauge, History, UserIcon } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function DriverDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [isOnline, setIsOnline] = useState(user?.isOnline || false);

  // Check driver verification status
  const { data: driverProfile } = useQuery({
    queryKey: ["/api/drivers/profile", user?.id],
    enabled: !!user?.id && user?.userType === 'driver',
  });

  const { data: driverTrips = [] } = useQuery({
    queryKey: ["/api/rides/driver", user?.id],
    enabled: !!user?.id && driverProfile?.verificationStatus === 'approved',
  });

  const { data: activeRide } = useQuery({
    queryKey: ["/api/rides/driver", user?.id, "active"],
    enabled: !!user?.id && driverProfile?.verificationStatus === 'approved',
    refetchInterval: 5000,
  });

  const statusMutation = useMutation({
    mutationFn: async (online: boolean) => {
      const response = await apiRequest("PATCH", `/api/users/${user?.id}/status`, { isOnline: online });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
    },
  });

  const handleStatusToggle = (online: boolean) => {
    // Prevent going online if not approved
    if (online && driverProfile?.verificationStatus !== 'approved') {
      setLocation("/driver-verification");
      return;
    }
    setIsOnline(online);
    statusMutation.mutate(online);
  };

  // Redirect to verification if not approved
  if (user?.userType === 'driver' && driverProfile && driverProfile.verificationStatus !== 'approved') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Verification Required</h2>
            <p className="text-gray-600 mb-4">
              {driverProfile.verificationStatus === 'pending' && "Your driver verification is pending approval. Please wait for our team to review your documents."}
              {driverProfile.verificationStatus === 'in_review' && "Your documents are under review. We'll notify you once the verification is complete."}
              {driverProfile.verificationStatus === 'rejected' && "Your verification was rejected. Please update your documents and resubmit."}
              {driverProfile.verificationStatus === 'suspended' && "Your driver account has been suspended. Contact support for assistance."}
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation("/driver-verification")}
                className="w-full bg-orange-500 text-white hover:bg-orange-600"
              >
                {driverProfile.verificationStatus === 'rejected' ? 'Update Documents' : 'View Verification Status'}
              </Button>
              <Button 
                onClick={() => setLocation("/auth")}
                variant="outline"
                className="w-full"
              >
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (activeRide) {
    setLocation("/active-ride");
    return null;
  }

  // Calculate earnings summary
  const completedTrips = driverTrips.filter((trip: any) => trip.status === "completed");
  const totalEarnings = completedTrips.reduce((sum: number, trip: any) => sum + parseFloat(trip.fare), 0);
  const todayTrips = completedTrips.filter((trip: any) => {
    const tripDate = new Date(trip.createdAt).toDateString();
    const today = new Date().toDateString();
    return tripDate === today;
  });

  return (
    <div className="min-h-screen bg-white pb-16 sm:pb-20">
      {/* Header */}
      <div className="bg-amber-800 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <UserCheck className="text-white w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">{user?.name || "Samuel Kiprotich"}</p>
              <p className="text-white/80 text-sm">Driver ID: #DR{user?.id?.toString().padStart(3, '0')}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              isOnline ? "bg-green-500 text-white" : "bg-gray-500 text-white"
            }`}>
              {isOnline ? t("online") : t("offline")}
            </div>
            <NotificationBell />
            <Button size="sm" variant="ghost" className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30">
              <Settings className="text-white w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Status Toggle */}
      <div className="px-6 py-4 bg-gray-50">
        <Card className="shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Driver Status</h3>
              <div className="flex items-center space-x-4">
                <Button
                  variant={!isOnline ? "default" : "outline"}
                  onClick={() => handleStatusToggle(false)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    !isOnline ? "bg-gray-300 text-gray-700" : "bg-gray-300 text-gray-700"
                  }`}
                >
                  {t("offline")}
                </Button>
                <Button
                  variant={isOnline ? "default" : "outline"}
                  onClick={() => handleStatusToggle(true)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    isOnline ? "bg-green-500 text-white" : "bg-gray-300 text-gray-700"
                  }`}
                >
                  {t("online")}
                </Button>
              </div>
            </div>
            <div className={`border rounded-lg p-3 ${
              isOnline ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
            }`}>
              <p className={`font-medium ${
                isOnline ? "text-green-700" : "text-gray-700"
              }`}>
                {isOnline 
                  ? "You are online and ready to receive ride requests" 
                  : "You are offline and will not receive ride requests"
                }
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Earnings Dashboard */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Today's {t("earnings")}</h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-500 mb-1">
                R {todayTrips.reduce((sum: number, trip: any) => sum + parseFloat(trip.fare), 0).toFixed(0)}
              </div>
              <p className="text-gray-600 text-sm">{t("totalEarned")}</p>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">{todayTrips.length}</div>
              <p className="text-gray-600 text-sm">{t("completedTrips")}</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Card className="shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-xl font-bold text-blue-600 mb-1">6.5</div>
              <p className="text-gray-600 text-sm">{t("hoursOnline")}</p>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-xl font-bold text-purple-600 mb-1">{user?.rating || "4.9"}</div>
              <p className="text-gray-600 text-sm">{t("rating")}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Trips */}
      <div className="px-6 py-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Trips</h3>
        <div className="space-y-3">
          {driverTrips.length > 0 ? (
            driverTrips.slice(0, 3).map((trip: any) => (
              <Card key={trip.id} className="shadow-md border border-gray-100">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <UserCheck className="text-blue-600 w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{trip.passenger?.name}</p>
                        <p className="text-gray-500 text-sm">
                          {new Date(trip.createdAt).toLocaleTimeString()} - {new Date(trip.completedAt || trip.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-orange-500">R {trip.fare}</p>
                      <div className="flex items-center">
                        <Star className="text-yellow-400 w-4 h-4 mr-1" />
                        <span className="text-sm text-gray-600">5.0</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>
                      <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      {trip.pickupLocation?.address || "Pickup"} → 
                      <span className="inline-block w-2 h-2 bg-red-500 rounded-full mx-2"></span>
                      {trip.dropoffLocation?.address || "Destination"}
                    </p>
                    <p className="mt-1">
                      <Car className="inline w-4 h-4 text-blue-500 mr-1" />
                      {trip.distance || "12.5"} km • {trip.duration || "45"} min
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-md border border-gray-100">
              <CardContent className="p-4">
                <div className="text-center py-8">
                  <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No trips yet</p>
                  <p className="text-gray-400 text-sm">Go online to start receiving ride requests!</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-4 pb-24">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Button 
            onClick={() => setLocation('/driver-training')} 
            className="bg-blue-500 text-white p-4 rounded-xl text-center shadow-lg hover:bg-blue-600 transition-colors h-auto"
          >
            <div>
              <UserIcon className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Training</span>
            </div>
          </Button>
          <Button 
            onClick={() => setLocation('/live-chat')} 
            className="bg-green-500 text-white p-4 rounded-xl text-center shadow-lg hover:bg-green-600 transition-colors h-auto"
          >
            <div>
              <Settings className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm font-medium">Support</span>
            </div>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Button className="bg-orange-500 text-white p-4 rounded-xl text-center shadow-lg hover:bg-orange-600 transition-colors h-auto">
            <div>
              <BarChart3 className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">{t("viewAnalytics")}</p>
            </div>
          </Button>
          <Button 
            variant="outline"
            className="bg-white text-amber-800 p-4 rounded-xl text-center shadow-lg border-2 border-amber-800 hover:bg-amber-50 transition-colors h-auto"
          >
            <div>
              <Wallet className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold">{t("withdraw")}</p>
            </div>
          </Button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom z-50">
        <div className="max-w-screen-sm mx-auto px-4 sm:px-6 py-2 sm:py-4">
          <div className="flex justify-around items-center">
            <Button 
              variant="ghost" 
              className="text-amber-800 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/driver")}
            >
              <Gauge className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("dashboard")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-amber-800 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/ride-history")}
            >
              <History className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("history")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-amber-800 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/driver-earnings")}
            >
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("earnings")}</span>
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-amber-800 flex flex-col items-center space-y-1 min-w-0 flex-1 px-2 py-2"
              onClick={() => setLocation("/profile")}
            >
              <UserIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs font-medium truncate">{t("profile")}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
