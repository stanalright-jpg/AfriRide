import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Car, Clock, MapPin, Star } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useQuery } from "@tanstack/react-query";

export default function RideHistory() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  const { data: rides = [] } = useQuery({
    queryKey: user?.role === "driver" ? ["/api/rides/driver", user?.id] : ["/api/rides/passenger", user?.id],
    enabled: !!user?.id,
  });

  const completedRides = rides.filter((ride: any) => ride.status === "completed");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className={`${user?.role === "driver" ? "bg-amber-800" : "bg-orange-500"} text-white px-6 py-4 shadow-lg`}>
        <div className="flex items-center justify-between">
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setLocation(user?.role === "driver" ? "/driver" : "/passenger")}
            className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30"
          >
            <ArrowLeft className="text-white w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">{t("history")}</h1>
          <div className="w-10 h-10"></div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        <div className="space-y-4">
          {completedRides.length > 0 ? (
            completedRides.map((ride: any) => (
              <Card key={ride.id} className="shadow-md border border-gray-100">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <Car className="text-orange-500 w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {user?.role === "driver" ? ride.passenger?.name : ride.driver?.name}
                        </p>
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="w-4 h-4 mr-1" />
                          {new Date(ride.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">R {ride.fare}</p>
                      <div className="flex items-center">
                        <Star className="text-yellow-400 w-4 h-4 mr-1" />
                        <span className="text-sm text-gray-600">5.0</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{ride.pickupLocation?.address || "Pickup Location"}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{ride.dropoffLocation?.address || "Destination"}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{ride.distance || "12.5"} km</span>
                      <span>{ride.duration || "25"} min</span>
                      <span className="capitalize">{ride.rideType}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-md border border-gray-100">
              <CardContent className="p-8">
                <div className="text-center">
                  <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">No rides yet</h3>
                  <p className="text-gray-500">
                    {user?.role === "driver" 
                      ? "Once you complete rides, they'll appear here."
                      : "Your completed rides will appear here."
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}