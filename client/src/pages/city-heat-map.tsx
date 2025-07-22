import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, TrendingUp, Users, Car, Package, Utensils, ShoppingCart, Clock } from "lucide-react";
import { ContextualHelp, HELP_STEPS } from "@/components/contextual-help";

interface DemandData {
  area: string;
  coordinates: [number, number];
  rideRequests: number;
  foodOrders: number;
  parcelDeliveries: number;
  groceryOrders: number;
  totalDemand: number;
  demandLevel: "low" | "medium" | "high" | "critical";
  averageWaitTime: number;
  availableDrivers: number;
  surgeMultiplier: number;
}

interface CityData {
  city: string;
  country: string;
  center: [number, number];
  zoom: number;
  areas: DemandData[];
}

// Real-time demand data for major African cities
const cityDemandData: CityData[] = [
  {
    city: "Johannesburg",
    country: "South Africa", 
    center: [-26.2041, 28.0473],
    zoom: 11,
    areas: [
      {
        area: "Sandton CBD",
        coordinates: [-26.1076, 28.0567],
        rideRequests: 145,
        foodOrders: 89,
        parcelDeliveries: 34,
        groceryOrders: 52,
        totalDemand: 320,
        demandLevel: "critical",
        averageWaitTime: 12,
        availableDrivers: 8,
        surgeMultiplier: 2.1
      },
      {
        area: "Rosebank",
        coordinates: [-26.1463, 28.0436],
        rideRequests: 78,
        foodOrders: 45,
        parcelDeliveries: 19,
        groceryOrders: 28,
        totalDemand: 170,
        demandLevel: "high",
        averageWaitTime: 8,
        availableDrivers: 12,
        surgeMultiplier: 1.6
      },
      {
        area: "Melville",
        coordinates: [-26.1886, 28.0097],
        rideRequests: 52,
        foodOrders: 67,
        parcelDeliveries: 15,
        groceryOrders: 23,
        totalDemand: 157,
        demandLevel: "medium",
        averageWaitTime: 6,
        availableDrivers: 18,
        surgeMultiplier: 1.3
      },
      {
        area: "Soweto",
        coordinates: [-26.2678, 27.8546],
        rideRequests: 89,
        foodOrders: 34,
        parcelDeliveries: 25,
        groceryOrders: 41,
        totalDemand: 189,
        demandLevel: "high",
        averageWaitTime: 9,
        availableDrivers: 15,
        surgeMultiplier: 1.4
      },
      {
        area: "Pretoria CBD",
        coordinates: [-25.7479, 28.2293],
        rideRequests: 67,
        foodOrders: 23,
        parcelDeliveries: 18,
        groceryOrders: 31,
        totalDemand: 139,
        demandLevel: "medium",
        averageWaitTime: 7,
        availableDrivers: 21,
        surgeMultiplier: 1.2
      }
    ]
  },
  {
    city: "Lagos",
    country: "Nigeria",
    center: [6.5244, 3.3792],
    zoom: 11,
    areas: [
      {
        area: "Victoria Island",
        coordinates: [6.4281, 3.4219],
        rideRequests: 234,
        foodOrders: 156,
        parcelDeliveries: 78,
        groceryOrders: 92,
        totalDemand: 560,
        demandLevel: "critical",
        averageWaitTime: 15,
        availableDrivers: 12,
        surgeMultiplier: 2.8
      },
      {
        area: "Ikeja",
        coordinates: [6.5955, 3.3087],
        rideRequests: 167,
        foodOrders: 89,
        parcelDeliveries: 45,
        groceryOrders: 67,
        totalDemand: 368,
        demandLevel: "critical",
        averageWaitTime: 13,
        availableDrivers: 9,
        surgeMultiplier: 2.3
      },
      {
        area: "Lekki",
        coordinates: [6.4698, 3.5852],
        rideRequests: 98,
        foodOrders: 134,
        parcelDeliveries: 56,
        groceryOrders: 73,
        totalDemand: 361,
        demandLevel: "high",
        averageWaitTime: 11,
        availableDrivers: 16,
        surgeMultiplier: 1.9
      }
    ]
  },
  {
    city: "Nairobi",
    country: "Kenya", 
    center: [-1.2921, 36.8219],
    zoom: 11,
    areas: [
      {
        area: "Westlands",
        coordinates: [-1.2676, 36.8108],
        rideRequests: 112,
        foodOrders: 78,
        parcelDeliveries: 34,
        groceryOrders: 56,
        totalDemand: 280,
        demandLevel: "high",
        averageWaitTime: 9,
        availableDrivers: 14,
        surgeMultiplier: 1.7
      },
      {
        area: "CBD",
        coordinates: [-1.2864, 36.8172],
        rideRequests: 156,
        foodOrders: 67,
        parcelDeliveries: 42,
        groceryOrders: 38,
        totalDemand: 303,
        demandLevel: "critical",
        averageWaitTime: 14,
        availableDrivers: 11,
        surgeMultiplier: 2.2
      },
      {
        area: "Karen",
        coordinates: [-1.3197, 36.6836],
        rideRequests: 67,
        foodOrders: 45,
        parcelDeliveries: 23,
        groceryOrders: 34,
        totalDemand: 169,
        demandLevel: "medium",
        averageWaitTime: 7,
        availableDrivers: 19,
        surgeMultiplier: 1.4
      }
    ]
  }
];

export default function CityHeatMap() {
  const [selectedCity, setSelectedCity] = useState<CityData>(cityDemandData[0]);
  const [selectedService, setSelectedService] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<string>("1h");

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // This would typically fetch real-time data from the API
      console.log("Updating heat map data...");
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getDemandColor = (level: string) => {
    switch (level) {
      case "critical": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getDemandIntensity = (level: string) => {
    switch (level) {
      case "critical": return "opacity-90";
      case "high": return "opacity-75";
      case "medium": return "opacity-60";
      case "low": return "opacity-45";
      default: return "opacity-30";
    }
  };

  const getServiceDemand = (area: DemandData, service: string) => {
    switch (service) {
      case "rides": return area.rideRequests;
      case "food": return area.foodOrders;
      case "parcel": return area.parcelDeliveries;
      case "grocery": return area.groceryOrders;
      default: return area.totalDemand;
    }
  };

  const totalCityDemand = selectedCity.areas.reduce((sum, area) => sum + area.totalDemand, 0);
  const avgWaitTime = selectedCity.areas.reduce((sum, area) => sum + area.averageWaitTime, 0) / selectedCity.areas.length;
  const totalDrivers = selectedCity.areas.reduce((sum, area) => sum + area.availableDrivers, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-2 md:p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header with Professional Branding */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl flex items-center justify-content shadow-lg">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="mx-auto">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">AfriRide Analytics</h1>
              <p className="text-orange-600 font-semibold text-sm sm:text-base">City Demand Heat Map</p>
            </div>
          </div>
          <p className="text-gray-600 text-sm sm:text-base">
            Real-time service demand visualization across African cities
          </p>
        </div>

        {/* Controls - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 mb-6">
          <Select value={selectedCity.city} onValueChange={(value) => {
            const city = cityDemandData.find(c => c.city === value);
            if (city) setSelectedCity(city);
          }}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cityDemandData.map((city) => (
                <SelectItem key={city.city} value={city.city}>
                  {city.city}, {city.country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Services</SelectItem>
              <SelectItem value="rides">Ride Requests</SelectItem>
              <SelectItem value="food">Food Delivery</SelectItem>
              <SelectItem value="parcel">Parcel Delivery</SelectItem>
              <SelectItem value="grocery">Grocery Orders</SelectItem>
            </SelectContent>
          </Select>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15m">15 min</SelectItem>
              <SelectItem value="1h">1 hour</SelectItem>
              <SelectItem value="6h">6 hours</SelectItem>
              <SelectItem value="24h">24 hours</SelectItem>
            </SelectContent>
          </Select>

          <Button 
            variant="outline" 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <Clock className="w-4 h-4" />
            Refresh Data
          </Button>
        </div>

        {/* City Overview Stats - Mobile Optimized */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6">
          <Card>
            <CardContent className="p-2 sm:p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                <span className="text-xs sm:text-sm font-medium">Total Demand</span>
              </div>
              <div className="text-lg sm:text-2xl font-bold mt-1">{totalCityDemand}</div>
              <div className="text-xs text-gray-500">requests/hour</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-2 sm:p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                <span className="text-xs sm:text-sm font-medium">Avg Wait Time</span>
              </div>
              <div className="text-lg sm:text-2xl font-bold mt-1">{Math.round(avgWaitTime)} min</div>
              <div className="text-xs text-gray-500">across all areas</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-2 sm:p-4">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                <span className="text-xs sm:text-sm font-medium">Active Drivers</span>
              </div>
              <div className="text-lg sm:text-2xl font-bold mt-1">{totalDrivers}</div>
              <div className="text-xs text-gray-500">currently online</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-2 sm:p-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                <span className="text-xs sm:text-sm font-medium">Coverage Areas</span>
              </div>
              <div className="text-lg sm:text-2xl font-bold mt-1">{selectedCity.areas.length}</div>
              <div className="text-xs text-gray-500">monitored zones</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="map" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="map">Heat Map View</TabsTrigger>
            <TabsTrigger value="list">Area Details</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-6">
            {/* Visual Heat Map */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  {selectedCity.city} Demand Heat Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative bg-gray-100 rounded-lg h-96 overflow-hidden">
                  {/* Map Background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 opacity-30"></div>
                  
                  {/* City Center Marker */}
                  <div 
                    className="absolute w-2 h-2 bg-blue-600 rounded-full transform -translate-x-1 -translate-y-1"
                    style={{
                      left: '50%',
                      top: '50%'
                    }}
                  ></div>
                  
                  {/* Area Heat Points */}
                  {selectedCity.areas.map((area, index) => {
                    const demand = getServiceDemand(area, selectedService);
                    const maxDemand = Math.max(...selectedCity.areas.map(a => getServiceDemand(a, selectedService)));
                    const size = Math.max(20, (demand / maxDemand) * 80);
                    
                    // Calculate position based on coordinates (simplified visualization)
                    const x = 20 + (index % 3) * 30 + Math.random() * 10;
                    const y = 20 + Math.floor(index / 3) * 40 + Math.random() * 10;
                    
                    return (
                      <div
                        key={area.area}
                        className={`absolute rounded-full ${getDemandColor(area.demandLevel)} ${getDemandIntensity(area.demandLevel)} cursor-pointer hover:scale-110 transition-transform`}
                        style={{
                          width: `${size}px`,
                          height: `${size}px`,
                          left: `${x}%`,
                          top: `${y}%`,
                          transform: 'translate(-50%, -50%)'
                        }}
                        title={`${area.area}: ${demand} requests`}
                      >
                        <div className="absolute inset-0 rounded-full animate-pulse bg-white opacity-20"></div>
                      </div>
                    );
                  })}
                  
                  {/* Legend */}
                  <div className="absolute bottom-4 left-4 bg-white rounded-lg p-3 shadow-lg">
                    <div className="text-sm font-medium mb-2">Demand Level</div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-xs">Critical</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-xs">High</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-xs">Medium</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-xs">Low</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="list" className="space-y-4">
            {/* Area Details List */}
            {selectedCity.areas
              .sort((a, b) => b.totalDemand - a.totalDemand)
              .map((area) => (
                <Card key={area.area}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{area.area}</h3>
                        <p className="text-sm text-gray-500">
                          {area.coordinates[0].toFixed(4)}, {area.coordinates[1].toFixed(4)}
                        </p>
                      </div>
                      <Badge 
                        variant={area.demandLevel === "critical" ? "destructive" : 
                               area.demandLevel === "high" ? "default" : "secondary"}
                      >
                        {area.demandLevel.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium">{area.rideRequests}</div>
                          <div className="text-xs text-gray-500">Rides</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-red-500" />
                        <div>
                          <div className="text-sm font-medium">{area.foodOrders}</div>
                          <div className="text-xs text-gray-500">Food</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-purple-500" />
                        <div>
                          <div className="text-sm font-medium">{area.parcelDeliveries}</div>
                          <div className="text-xs text-gray-500">Parcels</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4 text-green-500" />
                        <div>
                          <div className="text-sm font-medium">{area.groceryOrders}</div>
                          <div className="text-xs text-gray-500">Grocery</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span>Wait Time: {area.averageWaitTime} min</span>
                      <span>Drivers: {area.availableDrivers}</span>
                      <span>Surge: {area.surgeMultiplier}x</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Analytics Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Peak Demand Hours</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>8:00 AM - 10:00 AM</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-red-500 rounded"></div>
                        <span className="text-sm">High</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>12:00 PM - 2:00 PM</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-orange-500 rounded"></div>
                        <span className="text-sm">Medium</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>6:00 PM - 8:00 PM</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-red-500 rounded"></div>
                        <span className="text-sm">Critical</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Service Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedCity.areas.slice(0, 1).map(area => {
                      const total = area.totalDemand;
                      return (
                        <div key="distribution">
                          <div className="flex justify-between text-sm mb-2">
                            <span>Rides ({Math.round((area.rideRequests/total)*100)}%)</span>
                            <span>{area.rideRequests}</span>
                          </div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Food ({Math.round((area.foodOrders/total)*100)}%)</span>
                            <span>{area.foodOrders}</span>
                          </div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Parcels ({Math.round((area.parcelDeliveries/total)*100)}%)</span>
                            <span>{area.parcelDeliveries}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Grocery ({Math.round((area.groceryOrders/total)*100)}%)</span>
                            <span>{area.groceryOrders}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Contextual Help */}
      <ContextualHelp
        steps={HELP_STEPS["city-heat-map"]}
        page="city-heat-map"
      />
    </div>
  );
}