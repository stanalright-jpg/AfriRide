import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, TrendingUp, Clock, Car, Utensils, Package, ShoppingCart } from "lucide-react";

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
        rideRequests: 198,
        foodOrders: 145,
        parcelDeliveries: 67,
        groceryOrders: 89,
        totalDemand: 499,
        demandLevel: "critical",
        averageWaitTime: 15,
        availableDrivers: 12,
        surgeMultiplier: 2.8
      },
      {
        area: "Ikeja",
        coordinates: [6.6018, 3.3515],
        rideRequests: 134,
        foodOrders: 98,
        parcelDeliveries: 45,
        groceryOrders: 67,
        totalDemand: 344,
        demandLevel: "critical",
        averageWaitTime: 13,
        availableDrivers: 9,
        surgeMultiplier: 2.3
      },
      {
        area: "Surulere",
        coordinates: [6.5027, 3.3441],
        rideRequests: 89,
        foodOrders: 67,
        parcelDeliveries: 34,
        groceryOrders: 45,
        totalDemand: 235,
        demandLevel: "high",
        averageWaitTime: 10,
        availableDrivers: 18,
        surgeMultiplier: 1.8
      },
      {
        area: "Lekki",
        coordinates: [6.4474, 3.5562],
        rideRequests: 156,
        foodOrders: 123,
        parcelDeliveries: 56,
        groceryOrders: 78,
        totalDemand: 413,
        demandLevel: "critical",
        averageWaitTime: 14,
        availableDrivers: 10,
        surgeMultiplier: 2.5
      },
      {
        area: "Yaba",
        coordinates: [6.5158, 3.3707],
        rideRequests: 112,
        foodOrders: 89,
        parcelDeliveries: 67,
        groceryOrders: 93,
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
  const [selectedArea, setSelectedArea] = useState<DemandData | null>(null);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Updating heat map data...");
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const getServiceDemand = (area: DemandData, service: string) => {
    switch (service) {
      case "rides": return area.rideRequests;
      case "food": return area.foodOrders;
      case "parcel": return area.parcelDeliveries;
      case "grocery": return area.groceryOrders;
      default: return area.totalDemand;
    }
  };

  const getDemandColorHex = (level: string) => {
    switch (level) {
      case "critical": return "#ef4444";
      case "high": return "#f97316";
      case "medium": return "#eab308";
      case "low": return "#22c55e";
      default: return "#6b7280";
    }
  };

  const totalCityDemand = selectedCity.areas.reduce((sum, area) => sum + area.totalDemand, 0);
  const avgWaitTime = selectedCity.areas.reduce((sum, area) => sum + area.averageWaitTime, 0) / selectedCity.areas.length;
  const totalDrivers = selectedCity.areas.reduce((sum, area) => sum + area.availableDrivers, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-2 md:p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg">
              <MapPin className="w-6 h-6 text-white" />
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

        {/* Controls */}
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

        {/* City Overview Stats */}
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
            <TabsTrigger value="map">Interactive Heat Map</TabsTrigger>
            <TabsTrigger value="list">Area Details</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Heat Map */}
              <div className="lg:col-span-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      {selectedCity.city} Interactive Demand Heat Map
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative bg-gradient-to-br from-slate-900 via-gray-800 to-slate-900 rounded-lg h-[500px] overflow-hidden border-2 border-gray-700">
                      {/* Map Background with Streets */}
                      <div className="absolute inset-0 opacity-30">
                        <div className="w-full h-full" style={{
                          backgroundImage: `
                            linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px),
                            radial-gradient(circle at 25% 25%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
                            radial-gradient(circle at 75% 75%, rgba(239, 68, 68, 0.1) 0%, transparent 50%)
                          `,
                          backgroundSize: '30px 30px, 30px 30px, 200px 200px, 200px 200px'
                        }}></div>
                      </div>
                      
                      {/* Street-like lines */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-1/4 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
                        <div className="absolute top-2/4 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
                        <div className="absolute top-3/4 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
                        <div className="absolute left-1/4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-blue-400 to-transparent"></div>
                        <div className="absolute left-2/4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-blue-400 to-transparent"></div>
                        <div className="absolute left-3/4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-blue-400 to-transparent"></div>
                      </div>
                  
                      {/* City Center Marker */}
                      <div 
                        className="absolute w-3 h-3 bg-blue-400 rounded-full transform -translate-x-1/2 -translate-y-1/2 animate-pulse shadow-lg shadow-blue-400/50"
                        style={{ left: '50%', top: '50%' }}
                      >
                        <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping"></div>
                      </div>
                      
                      {/* Area Heat Points */}
                      {selectedCity.areas.map((area, index) => {
                        const demand = getServiceDemand(area, selectedService);
                        const maxDemand = Math.max(...selectedCity.areas.map(a => getServiceDemand(a, selectedService)));
                        const intensity = demand / maxDemand;
                        const size = Math.max(30, intensity * 100);
                        
                        // Improved positioning with circular distribution
                        const angle = (index * 2 * Math.PI) / selectedCity.areas.length;
                        const radius = 35 + (intensity * 20);
                        const x = 50 + radius * Math.cos(angle);
                        const y = 50 + radius * Math.sin(angle);
                        
                        return (
                          <div
                            key={area.area}
                            className="absolute cursor-pointer group"
                            style={{
                              left: `${Math.max(5, Math.min(95, x))}%`,
                              top: `${Math.max(5, Math.min(95, y))}%`,
                              transform: 'translate(-50%, -50%)'
                            }}
                            onClick={() => setSelectedArea(selectedArea === area ? null : area)}
                          >
                            {/* Main heat circle */}
                            <div
                              className="rounded-full transition-all duration-300 group-hover:scale-110"
                              style={{
                                width: `${size}px`,
                                height: `${size}px`,
                                background: `radial-gradient(circle, ${getDemandColorHex(area.demandLevel)}${Math.round(intensity * 80 + 20).toString(16)}, ${getDemandColorHex(area.demandLevel)}20)`,
                                border: `2px solid ${getDemandColorHex(area.demandLevel)}`,
                                boxShadow: `0 0 ${size/2}px ${getDemandColorHex(area.demandLevel)}40, inset 0 0 ${size/4}px rgba(255,255,255,0.2)`
                              }}
                            >
                              {/* Pulsing center */}
                              <div 
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full animate-pulse"
                                style={{
                                  width: `${size/3}px`,
                                  height: `${size/3}px`,
                                  background: getDemandColorHex(area.demandLevel),
                                  boxShadow: `0 0 ${size/6}px ${getDemandColorHex(area.demandLevel)}`
                                }}
                              ></div>
                            </div>
                            
                            {/* Area label */}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-black/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {area.area}
                              <br />
                              <span className="text-gray-300">{demand} requests</span>
                            </div>
                          </div>
                        );
                      })}
                      
                      {/* Legend */}
                      <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm text-white rounded-lg p-3 shadow-xl border border-gray-600">
                        <div className="text-sm font-semibold mb-2 text-gray-200">Demand Level</div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500 rounded-full shadow-lg shadow-red-500/40"></div>
                            <span className="text-xs font-medium">Critical (250+ req/hr)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-orange-500 rounded-full shadow-lg shadow-orange-500/40"></div>
                            <span className="text-xs font-medium">High (150-249 req/hr)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-yellow-500 rounded-full shadow-lg shadow-yellow-500/40"></div>
                            <span className="text-xs font-medium">Medium (100-149 req/hr)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-500 rounded-full shadow-lg shadow-green-500/40"></div>
                            <span className="text-xs font-medium">Low (&lt;100 req/hr)</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-2 border-t border-gray-600">
                          <div className="text-xs text-gray-400">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                              <span>City Center</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Selected Area Details */}
              <div className="lg:col-span-1">
                {selectedArea ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{selectedArea.area}</span>
                        <button 
                          onClick={() => setSelectedArea(null)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          ✕
                        </button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-blue-50 rounded-lg p-3">
                          <div className="text-xs text-blue-600">Ride Requests</div>
                          <div className="text-lg font-bold">{selectedArea.rideRequests}</div>
                        </div>
                        <div className="bg-red-50 rounded-lg p-3">
                          <div className="text-xs text-red-600">Food Orders</div>
                          <div className="text-lg font-bold">{selectedArea.foodOrders}</div>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3">
                          <div className="text-xs text-purple-600">Parcels</div>
                          <div className="text-lg font-bold">{selectedArea.parcelDeliveries}</div>
                        </div>
                        <div className="bg-green-50 rounded-lg p-3">
                          <div className="text-xs text-green-600">Grocery</div>
                          <div className="text-lg font-bold">{selectedArea.groceryOrders}</div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Demand:</span>
                          <span className="font-semibold">{selectedArea.totalDemand} req/hr</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Avg Wait Time:</span>
                          <span className="font-semibold">{selectedArea.averageWaitTime} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Available Drivers:</span>
                          <span className="font-semibold">{selectedArea.availableDrivers}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Surge Multiplier:</span>
                          <span className={`font-semibold ${selectedArea.surgeMultiplier > 1.5 ? 'text-red-600' : 'text-green-600'}`}>
                            {selectedArea.surgeMultiplier}x
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-6 text-center text-gray-500">
                      <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Click on a heat point to view area details</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="list" className="space-y-4">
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
                      <span>5:00 PM - 7:00 PM</span>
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
                    <div className="flex justify-between items-center">
                      <span>Ride Requests</span>
                      <span className="font-semibold">45%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Food Delivery</span>
                      <span className="font-semibold">28%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Grocery Orders</span>
                      <span className="font-semibold">18%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Parcel Delivery</span>
                      <span className="font-semibold">9%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}