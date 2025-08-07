import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, MapPin, Star, Car, Users, Crown, Smartphone, Shield, GraduationCap } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useCountry } from "@/components/country-selector";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MapContainer } from "@/components/map-container";
import { LadiesOnlyInfo } from "@/components/ladies-only-info";
import { formatCurrency, getLocalizedPricing } from "@/lib/currency";

type RideType = "standard" | "share" | "premium" | "ladies_only" | "scholar";

export default function RideRequest() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { selectedCountry } = useCountry();
  const { toast } = useToast();
  
  const [pickupLocation, setPickupLocation] = useState("Current Location");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [selectedRideType, setSelectedRideType] = useState<RideType>("standard");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");

  const { data: fareEstimate } = useQuery({
    queryKey: ["/api/calculate-fare", { distance: 12.5, rideType: selectedRideType }],
    queryFn: async () => {
      const response = await apiRequest("POST", "/api/calculate-fare", {
        distance: 12.5, // Mock distance
        rideType: selectedRideType,
      });
      return response.json();
    },
    enabled: !!dropoffLocation && dropoffLocation.trim().length > 0,
  });

  const createRideMutation = useMutation({
    mutationFn: async (rideData: any) => {
      const response = await apiRequest("POST", "/api/rides", rideData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Ride requested!",
        description: "Looking for nearby drivers...",
      });
      setLocation("/active-ride");
    },
    onError: (error: any) => {
      toast({
        title: "Request failed",
        description: error.message || "Unable to request ride",
        variant: "destructive",
      });
    },
  });

  const handleRequestRide = () => {
    if (!dropoffLocation.trim()) {
      toast({
        title: "Missing destination",
        description: "Please enter your destination",
        variant: "destructive",
      });
      return;
    }

    // Check if ladies-only ride is selected and user gender
    if (selectedRideType === "ladies_only" && user?.gender !== "female") {
      toast({
        title: "Ladies Only Ride",
        description: "This ride type is available only for verified female passengers",
        variant: "destructive",
      });
      return;
    }

    const rideData = {
      passengerId: user!.id,
      pickupLocation: {
        lat: -26.2041,
        lng: 28.0473,
        address: pickupLocation,
      },
      dropoffLocation: {
        lat: -26.1849,
        lng: 28.0653,
        address: dropoffLocation,
      },
      fare: String(fareEstimate?.fare || 420),
      rideType: selectedRideType,
      paymentMethod,
    };

    createRideMutation.mutate(rideData);
  };

  const countryId = selectedCountry?.id || 'za';
  const localPricing = getLocalizedPricing(countryId);

  const rideOptions = [
    {
      type: "standard" as RideType,
      name: "AfriRide",
      description: "4 seats • 3 min away",
      icon: Car,
      price: fareEstimate?.fare || localPricing.standard,
      time: "25 min",
      color: "bg-orange-500",
    },
    {
      type: "share" as RideType,
      name: "AfriRide Share",
      description: "Shared ride • 5 min away",
      icon: Users,
      price: Math.round((fareEstimate?.fare || localPricing.share)),
      time: "35 min",
      color: "bg-amber-800",
    },
    {
      type: "premium" as RideType,
      name: "AfriRide Premium",
      description: "Luxury • 7 min away",
      icon: Crown,
      price: Math.round((fareEstimate?.fare || localPricing.premium)),
      time: "22 min",
      color: "bg-yellow-500",
    },
    {
      type: "ladies_only" as RideType,
      name: "AfriRide Ladies",
      description: "Female drivers only • 4 min away",
      icon: Shield,
      price: Math.round((fareEstimate?.fare || localPricing.ladies_only)),
      time: "23 min",
      color: "bg-pink-500",
    },
    {
      type: "scholar" as RideType,
      name: "Scholar Ride",
      description: "Shared ride to school • 10 min away",
      icon: GraduationCap,
      price: Math.round((fareEstimate?.fare || localPricing.scholar)),
      time: "30 min",
      color: "bg-blue-500",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setLocation("/passenger")}
            className="w-10 h-10 bg-white/20 rounded-full p-0 hover:bg-white/30"
          >
            <ArrowLeft className="text-white w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Request a Ride</h1>
          <div className="w-10 h-10"></div>
        </div>
      </div>

      {/* Location Input */}
      <div className="px-6 py-4 bg-gray-50">
        <div className="space-y-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <Input
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-4 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder={t("pickupLocation")}
            />
            <Button size="sm" variant="ghost" className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500 p-0">
              <MapPin className="w-4 h-4" />
            </Button>
          </div>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            </div>
            <Input
              value={dropoffLocation}
              onChange={(e) => setDropoffLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-4 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder={t("whereTo")}
            />
            <Button size="sm" variant="ghost" className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500 p-0">
              <Star className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="px-6 py-4">
        <MapContainer 
          showRoute={!!dropoffLocation} 
          markers={dropoffLocation ? [
            { lat: -25.7461, lng: 28.1881, type: "pickup" },
            { lat: -25.7520, lng: 28.2000, type: "dropoff" }
          ] : []}
        />
      </div>

      {/* Ride Options */}
      <div className="px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{t("chooseRide")}</h3>
        <div className="space-y-3">
          {rideOptions.map((option) => (
            <Card
              key={option.type}
              className={`cursor-pointer shadow-md transition-all ${
                selectedRideType === option.type
                  ? "border-2 border-orange-500"
                  : "border border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setSelectedRideType(option.type)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 ${option.color} rounded-lg flex items-center justify-center`}>
                      <option.icon className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{option.name}</p>
                      <p className="text-gray-500 text-sm">{option.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg" style={{ color: option.color.replace('bg-', 'text-') }}>
                      {dropoffLocation && dropoffLocation.trim() ? 
                        formatCurrency(option.price, countryId) : 
                        "Enter destination"
                      }
                    </p>
                    <p className="text-gray-500 text-sm">{option.time}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Ladies-Only Information */}
        {selectedRideType === "ladies_only" && (
          <div className="mt-4">
            <LadiesOnlyInfo />
          </div>
        )}
      </div>

      {/* Payment Method */}
      <div className="px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{t("paymentMethods")}</h3>
        <Card className="shadow-md border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Smartphone className="text-green-600 w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800">M-Pesa</p>
                  <p className="text-gray-500 text-sm">**** 1234</p>
                </div>
              </div>
              <Button variant="ghost" className="text-orange-500 font-medium">
                Change
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Request Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <Button 
          onClick={handleRequestRide}
          disabled={createRideMutation.isPending || !dropoffLocation.trim()}
          className="w-full bg-orange-500 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-orange-600 transition-colors"
        >
          {createRideMutation.isPending ? "Requesting..." : t("requestAfriRide")}
        </Button>
      </div>
    </div>
  );
}
