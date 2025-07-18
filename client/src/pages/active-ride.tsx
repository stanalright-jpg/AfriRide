import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, MessageCircle, Navigation, Flag, AlertTriangle, X, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MapContainer } from "@/components/map-container";

export default function ActiveRide() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Get active ride based on user type
  const { data: activeRide, isLoading } = useQuery({
    queryKey: user?.userType === "passenger" 
      ? ["/api/rides/passenger", user?.id, "active"]
      : ["/api/rides/driver", user?.id, "active"],
    enabled: !!user?.id,
    refetchInterval: 3000, // Poll every 3 seconds
  });

  const updateRideMutation = useMutation({
    mutationFn: async ({ rideId, updates }: { rideId: number; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/rides/${rideId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: user?.userType === "passenger" 
          ? ["/api/rides/passenger", user?.id, "active"]
          : ["/api/rides/driver", user?.id, "active"]
      });
    },
  });

  // Timer for ride duration
  useEffect(() => {
    if (activeRide?.status === "in_progress") {
      const interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeRide?.status]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStatusUpdate = (newStatus: string) => {
    if (!activeRide) return;
    
    const updates: any = { status: newStatus };
    if (newStatus === "completed") {
      updates.completedAt = new Date().toISOString();
    }
    
    updateRideMutation.mutate({ 
      rideId: activeRide.id, 
      updates 
    });

    if (newStatus === "completed") {
      toast({
        title: "Trip completed!",
        description: "Thank you for riding with AfriRide.",
      });
      setTimeout(() => {
        setLocation(user?.userType === "passenger" ? "/passenger" : "/driver");
      }, 2000);
    }
  };

  const handleCancel = () => {
    if (!activeRide) return;
    
    updateRideMutation.mutate({ 
      rideId: activeRide.id, 
      updates: { status: "cancelled" }
    });
    
    toast({
      title: "Trip cancelled",
      description: "The ride has been cancelled.",
      variant: "destructive",
    });
    
    setTimeout(() => {
      setLocation(user?.userType === "passenger" ? "/passenger" : "/driver");
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ride details...</p>
        </div>
      </div>
    );
  }

  if (!activeRide) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No active ride found</p>
          <Button onClick={() => setLocation(user?.userType === "passenger" ? "/passenger" : "/driver")}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isDriver = user?.userType === "driver";
  const otherUser = isDriver ? activeRide.passenger : activeRide.driver;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-green-600 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Navigation className="text-white w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">{t("activeRide")}</p>
              <p className="text-white/80 text-sm">{t("tripInProgress")}</p>
            </div>
          </div>
          <div className="bg-white/20 px-3 py-1 rounded-full">
            <span className="text-sm font-medium">{formatTime(timeElapsed)}</span>
          </div>
        </div>
      </div>

      {/* Other User Info */}
      <div className="px-6 py-4 bg-gray-50">
        <Card className="shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {otherUser?.name?.[0] || "U"}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{otherUser?.name || "User"}</p>
                  <div className="flex items-center">
                    <span className="text-yellow-400 mr-1">★</span>
                    <span className="text-sm text-gray-600">{otherUser?.rating || "4.9"}</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button size="sm" className="w-10 h-10 bg-green-100 rounded-full p-0 hover:bg-green-200">
                  <Phone className="text-green-600 w-4 h-4" />
                </Button>
                <Button size="sm" className="w-10 h-10 bg-blue-100 rounded-full p-0 hover:bg-blue-200">
                  <MessageCircle className="text-blue-600 w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Trip Details */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{t("pickup")}</p>
                  <p className="text-gray-600 text-sm">{activeRide.pickupLocation?.address}</p>
                </div>
              </div>
              <div className="ml-6 border-l-2 border-gray-200 h-4"></div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{t("destination")}</p>
                  <p className="text-gray-600 text-sm">{activeRide.dropoffLocation?.address}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Map */}
      <div className="px-6 py-4">
        <MapContainer 
          showRoute 
          height="h-64"
          markers={[
            { lat: -25.7461, lng: 28.1881, type: "pickup" },
            { lat: -25.7520, lng: 28.2000, type: "dropoff" },
            { lat: -25.7490, lng: 28.1940, type: "driver" }
          ]}
        />
        
        {/* ETA and Distance overlay */}
        <div className="relative -mt-52 ml-4 mb-48">
          <Card className="w-32 shadow-md">
            <CardContent className="p-3">
              <p className="text-sm font-medium text-gray-800">ETA: 12 min</p>
              <p className="text-xs text-gray-600">6.2 km remaining</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Trip Status */}
      <div className="px-6 py-4">
        <Card className="shadow-md">
          <CardContent className="p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t("tripStatus")}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Check className="text-white w-4 h-4" />
                </div>
                <p className="text-gray-600">Ride accepted</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Check className="text-white w-4 h-4" />
                </div>
                <p className="text-gray-600">Arrived at pickup</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
                <p className="text-gray-800 font-medium">Trip in progress</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                  <Flag className="text-white w-4 h-4" />
                </div>
                <p className="text-gray-400">Trip completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Driver Actions */}
      {isDriver && (
        <div className="px-6 py-4 pb-24">
          <div className="space-y-4">
            <Button 
              onClick={() => handleStatusUpdate("completed")}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-green-700 transition-colors"
            >
              <Flag className="mr-2 w-5 h-5" />
              {t("completeTrip")}
            </Button>
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="destructive"
                className="py-3 rounded-xl font-semibold"
              >
                <AlertTriangle className="mr-2 w-4 h-4" />
                {t("reportIssue")}
              </Button>
              <Button 
                variant="outline"
                onClick={handleCancel}
                className="py-3 rounded-xl font-semibold border-red-500 text-red-500 hover:bg-red-50"
              >
                <X className="mr-2 w-4 h-4" />
                {t("cancelTrip")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Trip Summary */}
      <div className="px-6 py-4 pb-24">
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">{t("tripSummary")}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-500">R {activeRide.fare}</p>
                <p className="text-gray-600 text-sm">{t("tripFare")}</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{activeRide.distance || "12.5"} km</p>
                <p className="text-gray-600 text-sm">{t("distance")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
