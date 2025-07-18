import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Shield, MapPin, Clock, Star, Phone, MessageCircle,
  AlertTriangle, CheckCircle, Users, Heart
} from "lucide-react";
import { useAuth } from "@/contexts/simple-context";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface FemaleDriver {
  id: number;
  userId: number;
  vehicleModel: string;
  vehicleColor: string;
  vehicleRegistration: string;
  femaleOnlyRides: boolean;
  currentLocation: { lat: number; lng: number };
  user: {
    name: string;
    rating: string;
    totalRatings: number;
    phone: string;
  };
  distance?: number;
  estimatedArrival?: number;
}

interface RideRequest {
  pickupLocation: { lat: number; lng: number; address: string };
  dropoffLocation: { lat: number; lng: number; address: string };
  rideType: string;
  femaleOnlyRide: boolean;
  serviceType: string;
}

export default function FemaleOnlyRide() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [femaleOnlyEnabled, setFemaleOnlyEnabled] = useState(false);
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [selectedDriver, setSelectedDriver] = useState<FemaleDriver | null>(null);

  // Fetch available female drivers
  const { data: femaleDrivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ['/api/drivers/female-only'],
    queryFn: () => apiRequest('/api/drivers/female-only'),
    enabled: femaleOnlyEnabled,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Request female-only ride
  const requestRideMutation = useMutation({
    mutationFn: async (rideData: RideRequest) => {
      return apiRequest('/api/rides/request', {
        method: 'POST',
        body: JSON.stringify(rideData),
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Ride requested!",
        description: "Looking for a female driver near you...",
      });
      setLocation(`/active-ride?rideId=${data.rideId}`);
    },
    onError: (error: any) => {
      toast({
        title: "Request failed",
        description: error.message || "Unable to request female-only ride",
        variant: "destructive",
      });
    },
  });

  const handleRequestRide = () => {
    if (!pickupLocation || !dropoffLocation) {
      toast({
        title: "Missing information",
        description: "Please enter pickup and dropoff locations",
        variant: "destructive",
      });
      return;
    }

    if (!user || user.gender !== 'female') {
      toast({
        title: "Access restricted",
        description: "Female-only rides are available to female passengers only",
        variant: "destructive",
      });
      return;
    }

    const rideData: RideRequest = {
      pickupLocation: {
        lat: -25.7479, // Pretoria coordinates (demo)
        lng: 28.2293,
        address: pickupLocation
      },
      dropoffLocation: {
        lat: -25.7461,
        lng: 28.1881,
        address: dropoffLocation
      },
      rideType: 'female_only',
      femaleOnlyRide: true,
      serviceType: 'ride'
    };

    requestRideMutation.mutate(rideData);
  };

  // Check if user is female
  const canAccessFemaleOnlyRides = user?.gender === 'female';

  if (!canAccessFemaleOnlyRides) {
    return (
      <div className="container mx-auto p-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Female-only rides are available to female passengers only. This service is designed to provide enhanced safety and comfort for women.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 text-pink-600">🚺 Female-Only Rides</h1>
        <p className="text-gray-600">Safe, comfortable transportation with verified female drivers</p>
      </div>

      {/* Safety Features */}
      <Card className="border-pink-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-600">
            <Shield className="h-5 w-5" />
            Enhanced Safety Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-pink-500" />
              <div>
                <p className="font-medium text-sm">Verified Female Drivers</p>
                <p className="text-xs text-gray-600">Background checked & verified</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <Heart className="h-5 w-5 text-pink-500" />
              <div>
                <p className="font-medium text-sm">Safe Space</p>
                <p className="text-xs text-gray-600">Comfortable environment for women</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <MessageCircle className="h-5 w-5 text-pink-500" />
              <div>
                <p className="font-medium text-sm">24/7 Support</p>
                <p className="text-xs text-gray-600">Female support team available</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enable Female-Only Rides */}
      <Card>
        <CardHeader>
          <CardTitle>Request Female-Only Ride</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-pink-200 rounded-lg bg-pink-50">
            <div>
              <Label htmlFor="female-only-toggle" className="text-base font-medium">
                Request female driver only
              </Label>
              <p className="text-sm text-gray-600">Only female drivers will be matched for this ride</p>
            </div>
            <Switch
              id="female-only-toggle"
              checked={femaleOnlyEnabled}
              onCheckedChange={setFemaleOnlyEnabled}
            />
          </div>

          {femaleOnlyEnabled && (
            <>
              {/* Location Inputs */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="pickup">Pickup Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      id="pickup"
                      type="text"
                      placeholder="Enter pickup location"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="dropoff">Dropoff Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      id="dropoff"
                      type="text"
                      placeholder="Enter destination"
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="instructions">Special Instructions (Optional)</Label>
                  <textarea
                    id="instructions"
                    placeholder="Any special requests or instructions for your driver..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              {/* Available Female Drivers */}
              {driversLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Finding female drivers nearby...</p>
                </div>
              ) : femaleDrivers.length > 0 ? (
                <div>
                  <h3 className="font-medium mb-3">Available Female Drivers ({femaleDrivers.length})</h3>
                  <div className="space-y-3">
                    {femaleDrivers.slice(0, 3).map((driver: FemaleDriver) => (
                      <div 
                        key={driver.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedDriver?.id === driver.id 
                            ? 'border-pink-500 bg-pink-50' 
                            : 'border-gray-200 hover:border-pink-300'
                        }`}
                        onClick={() => setSelectedDriver(driver)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                              <Users className="h-6 w-6 text-pink-600" />
                            </div>
                            <div>
                              <h4 className="font-medium">{driver.user.name}</h4>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Star className="h-4 w-4 text-yellow-400" />
                                <span>{driver.user.rating} ({driver.user.totalRatings} reviews)</span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {driver.vehicleModel} • {driver.vehicleColor}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-pink-100 text-pink-800">
                              🚺 Female Driver
                            </Badge>
                            <div className="mt-1 text-sm text-gray-600 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {driver.estimatedArrival || 5} mins away
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    No female drivers available nearby. Please try again in a few minutes or contact support.
                  </AlertDescription>
                </Alert>
              )}

              {/* Request Button */}
              <Button
                onClick={handleRequestRide}
                disabled={!pickupLocation || !dropoffLocation || requestRideMutation.isPending}
                className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 text-lg font-medium"
              >
                {requestRideMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Requesting Ride...
                  </div>
                ) : (
                  "Request Female-Only Ride"
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Emergency Features */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Emergency Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <Phone className="h-4 w-4 mr-2" />
                Emergency Contacts
              </Button>
              <p className="text-sm text-gray-600">Quick access to emergency services and trusted contacts</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <MessageCircle className="h-4 w-4 mr-2" />
                Safety Check-In
              </Button>
              <p className="text-sm text-gray-600">Automated safety check-ins during your ride</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}