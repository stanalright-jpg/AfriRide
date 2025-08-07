import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, TrendingUp, Clock, Car, Utensils, Package, ShoppingCart, Navigation, BarChart3, List } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState<string>("map");
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);

  // Initialize Google Maps
  useEffect(() => {
    const initMap = () => {
      if (mapRef.current && !mapInstance) {
        const map = new (window as any).google.maps.Map(mapRef.current, {
          zoom: selectedCity.zoom,
          center: { lat: selectedCity.center[0], lng: selectedCity.center[1] },
          styles: [
            {
              "featureType": "all",
              "elementType": "geometry.fill",
              "stylers": [{"weight": "2.00"}]
            },
            {
              "featureType": "all",
              "elementType": "geometry.stroke",
              "stylers": [{"color": "#9c9c9c"}]
            },
            {
              "featureType": "all",
              "elementType": "labels.text",
              "stylers": [{"visibility": "on"}]
            },
            {
              "featureType": "landscape",
              "elementType": "all",
              "stylers": [{"color": "#f2f2f2"}]
            },
            {
              "featureType": "landscape",
              "elementType": "geometry.fill",
              "stylers": [{"color": "#ffffff"}]
            },
            {
              "featureType": "landscape.man_made",
              "elementType": "geometry.fill",
              "stylers": [{"color": "#ffffff"}]
            },
            {
              "featureType": "poi",
              "elementType": "all",
              "stylers": [{"visibility": "off"}]
            },
            {
              "featureType": "road",
              "elementType": "all",
              "stylers": [{"saturation": -100}, {"lightness": 45}]
            },
            {
              "featureType": "road",
              "elementType": "geometry.fill",
              "stylers": [{"color": "#eeeeee"}]
            },
            {
              "featureType": "road",
              "elementType": "labels.text.fill",
              "stylers": [{"color": "#7b7b7b"}]
            },
            {
              "featureType": "road",
              "elementType": "labels.text.stroke",
              "stylers": [{"color": "#ffffff"}]
            },
            {
              "featureType": "road.highway",
              "elementType": "all",
              "stylers": [{"visibility": "simplified"}]
            },
            {
              "featureType": "road.arterial",
              "elementType": "labels.icon",
              "stylers": [{"visibility": "off"}]
            },
            {
              "featureType": "transit",
              "elementType": "all",
              "stylers": [{"visibility": "off"}]
            },
            {
              "featureType": "water",
              "elementType": "all",
              "stylers": [{"color": "#46bcec"}, {"visibility": "on"}]
            },
            {
              "featureType": "water",
              "elementType": "geometry.fill",
              "stylers": [{"color": "#c8d7d4"}]
            },
            {
              "featureType": "water",
              "elementType": "labels.text.fill",
              "stylers": [{"color": "#070707"}]
            },
            {
              "featureType": "water",
              "elementType": "labels.text.stroke",
              "stylers": [{"color": "#ffffff"}]
            }
          ],
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          scaleControl: false,
          streetViewControl: false,
          rotateControl: false,
          fullscreenControl: true
        });

        // Add heat map markers for each area
        selectedCity.areas.forEach((area) => {
          const demand = getServiceDemand(area, selectedService);
          const maxDemand = Math.max(...selectedCity.areas.map(a => getServiceDemand(a, selectedService)));
          const intensity = demand / maxDemand;
          
          // Create custom marker
          const marker = new (window as any).google.maps.Marker({
            position: { lat: area.coordinates[0], lng: area.coordinates[1] },
            map: map,
            title: area.area,
            icon: {
              path: (window as any).google.maps.SymbolPath.CIRCLE,
              fillColor: getDemandColorHex(area.demandLevel),
              fillOpacity: 0.8,
              scale: Math.max(15, intensity * 30),
              strokeColor: getDemandColorHex(area.demandLevel),
              strokeWeight: 3,
              strokeOpacity: 1.0
            }
          });

          // Add click listener
          marker.addListener('click', () => {
            setSelectedArea(area);
          });

          // Create info window
          const infoWindow = new (window as any).google.maps.InfoWindow({
            content: `
              <div class="p-2">
                <h3 class="font-bold text-gray-800">${area.area}</h3>
                <div class="text-sm text-gray-600 mt-2">
                  <div><strong>Total Demand:</strong> ${area.totalDemand} req/hr</div>
                  <div><strong>Wait Time:</strong> ${area.averageWaitTime} min</div>
                  <div><strong>Available Drivers:</strong> ${area.availableDrivers}</div>
                  <div><strong>Surge:</strong> ${area.surgeMultiplier}x</div>
                </div>
              </div>
            `
          });

          // Show info window on hover
          marker.addListener('mouseover', () => {
            infoWindow.open(map, marker);
          });

          marker.addListener('mouseout', () => {
            infoWindow.close();
          });
        });

        setMapInstance(map);
      }
    };

    // Load Google Maps if not already loaded
    if (!(window as any).google?.maps) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBdVr4ErDIGZNhCT3vU-UDOJMIeWiVX4ew&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      initMap();
    }
  }, [selectedCity, selectedService]);

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Updating driver demand heat map data...");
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
        {/* Enhanced Header with Modern Design */}
        <div className="mb-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 via-red-500 to-pink-600 p-6 shadow-2xl">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-xl border border-white/30">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <div className="text-white">
                  <h1 className="text-3xl sm:text-4xl font-bold mb-1">AfriRide Analytics</h1>
                  <p className="text-orange-100 font-medium text-lg">City Demand Heat Map</p>
                </div>
              </div>
              <p className="text-white/90 text-base sm:text-lg leading-relaxed max-w-2xl">
                Driver dispatch system showing real-time demand patterns and fleet optimization data across African cities
              </p>
              
              {/* Live indicator */}
              <div className="flex items-center gap-2 mt-4">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                <span className="text-white/80 text-sm font-medium">Live Data Feed</span>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-white/10 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
          </div>
        </div>

        {/* Enhanced Controls */}
        <Card className="mb-6 shadow-lg border-gray-200/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <h3 className="font-semibold text-gray-800">Control Panel</h3>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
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
                className="flex items-center gap-2 w-full sm:w-auto bg-gradient-to-r from-green-50 to-blue-50 border-green-300 hover:from-green-100 hover:to-blue-100"
              >
                <Clock className="w-4 h-4" />
                Refresh Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced City Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-700">Total Demand</span>
                  <div className="text-xs text-gray-500">requests/hour</div>
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-gray-800">{totalCityDemand.toLocaleString()}</div>
              <div className="w-full bg-orange-100 h-1 rounded-full mt-2">
                <div className="h-1 bg-orange-500 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-700">Avg Wait Time</span>
                  <div className="text-xs text-gray-500">across all areas</div>
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-gray-800">{Math.round(avgWaitTime)} min</div>
              <div className="w-full bg-blue-100 h-1 rounded-full mt-2">
                <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${Math.max(20, Math.min(100, (15 - avgWaitTime) * 6))}%` }}></div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Car className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-700">Active Drivers</span>
                  <div className="text-xs text-gray-500">currently online</div>
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-gray-800">{totalDrivers}</div>
              <div className="w-full bg-green-100 h-1 rounded-full mt-2">
                <div className="h-1 bg-green-500 rounded-full" style={{ width: `${Math.min(100, (totalDrivers / 100) * 100)}%` }}></div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-700">Coverage Areas</span>
                  <div className="text-xs text-gray-500">monitored zones</div>
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-gray-800">{selectedCity.areas.length}</div>
              <div className="w-full bg-purple-100 h-1 rounded-full mt-2">
                <div className="h-1 bg-purple-500 rounded-full" style={{ width: `${Math.min(100, (selectedCity.areas.length / 10) * 100)}%` }}></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Buttons */}
        <div className="flex flex-wrap gap-3 mb-6">
          <Button
            onClick={() => setActiveTab("map")}
            variant={activeTab === "map" ? "default" : "outline"}
            className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all ${
              activeTab === "map" 
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg scale-105" 
                : "hover:bg-orange-50 hover:border-orange-300"
            }`}
          >
            <Navigation className="w-4 h-4" />
            Heat Map View
          </Button>
          <Button
            onClick={() => setActiveTab("list")}
            variant={activeTab === "list" ? "default" : "outline"}
            className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all ${
              activeTab === "list" 
                ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg scale-105" 
                : "hover:bg-blue-50 hover:border-blue-300"
            }`}
          >
            <List className="w-4 h-4" />
            Area Details
          </Button>
          <Button
            onClick={() => setActiveTab("analytics")}
            variant={activeTab === "analytics" ? "default" : "outline"}
            className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all ${
              activeTab === "analytics" 
                ? "bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-lg scale-105" 
                : "hover:bg-green-50 hover:border-green-300"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </Button>
        </div>

        <div className="w-full">
        {activeTab === "map" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Google Maps Heat Map */}
              <div className="lg:col-span-3">
                <Card className="shadow-xl border-0 bg-gradient-to-br from-slate-50 to-gray-100">
                  <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 text-white rounded-t-lg">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-lg">{selectedCity.city} Heat Map</div>
                          <div className="text-slate-300 text-sm font-normal">{selectedCity.country}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-slate-300">Real-time</span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div 
                      ref={mapRef}
                      className="w-full h-[600px] rounded-b-lg"
                      style={{ minHeight: '600px' }}
                    ></div>
                    {/* Legend */}
                    <div className="absolute bottom-4 left-4 bg-black/90 backdrop-blur-sm text-white rounded-lg p-4 shadow-xl border border-gray-600 z-10">
                      <div className="text-sm font-semibold mb-3 text-gray-200">Driver Demand Levels</div>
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
                        <div className="text-xs text-gray-400">Click markers for area details</div>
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
          </div>
        )}

        {activeTab === "list" && (
          <div className="space-y-4">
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
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="space-y-6">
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
          </div>
        )}
        </div>
      </div>
    </div>
  );
}