import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, TrendingUp, Clock, Car, Navigation, BarChart3, List, Loader2, AlertCircle, Home, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
  country?: string;
}

interface DemandZone {
  id: string;
  lat: number;
  lng: number;
  name: string;
  activeDrivers: number;
  activeRides: number;
  avgWaitTime: number;
  surgeMultiplier: number;
  demandLevel: "low" | "medium" | "high" | "critical";
}

export default function CityHeatMapNew() {
  const [, navigate] = useLocation();
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [demandZones, setDemandZones] = useState<DemandZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<DemandZone | null>(null);
  const [activeTab, setActiveTab] = useState<string>("map");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [heatMapLayer, setHeatMapLayer] = useState<any>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Initialize Google Maps and get location
  useEffect(() => {
    initializeMapAndLocation();
  }, []);

  const initializeMapAndLocation = async () => {
    try {
      setIsLoading(true);
      setError("");

      // Load Google Maps if not already loaded
      if (!(window as any).google?.maps) {
        await loadGoogleMaps();
      }

      // Get user location
      const location = await getCurrentLocation();
      setUserLocation(location);

      // Generate demand zones around user location
      const zones = generateDemandZones(location.lat, location.lng);
      setDemandZones(zones);

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to load map";
      console.error("Map initialization error:", err);
      
      // If Google Maps fails, still try to get location and show fallback
      if (errorMsg.includes("Google Maps")) {
        try {
          const location = await getCurrentLocationFallback();
          setUserLocation(location);
          const zones = generateDemandZones(location.lat, location.lng);
          setDemandZones(zones);
          setError("Maps view unavailable - showing data view");
        } catch (locationErr) {
          setError("Unable to access location services");
        }
      } else {
        setError(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadGoogleMaps = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if ((window as any).google?.maps?.visualization) {
        console.log('Google Maps already loaded');
        resolve();
        return;
      }

      console.log('Loading Google Maps API...');
      const script = document.createElement('script');
      
      // Create unique callback name to avoid conflicts
      const callbackName = `initMap_${Date.now()}`;
      
      (window as any)[callbackName] = () => {
        console.log('Google Maps loaded successfully');
        delete (window as any)[callbackName];
        resolve();
      };

      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBdVr4ErDIGZNhCT3vU-UDOJMIeWiVX4ew&libraries=visualization&callback=${callbackName}`;
      script.async = true;
      script.defer = true;
      
      script.onerror = () => {
        console.error('Failed to load Google Maps');
        delete (window as any)[callbackName];
        reject(new Error("Failed to load Google Maps"));
      };
      
      // Add timeout as fallback
      setTimeout(() => {
        if ((window as any)[callbackName]) {
          console.error('Google Maps loading timeout');
          delete (window as any)[callbackName];
          reject(new Error("Google Maps loading timeout"));
        }
      }, 8000);

      document.head.appendChild(script);
    });
  };

  const getCurrentLocationFallback = (): Promise<UserLocation> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve({ 
            lat: latitude, 
            lng: longitude, 
            city: "Current Location", 
            country: "Unknown" 
          });
        },
        () => reject(new Error("Location access denied")),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 300000 }
      );
    });
  };

  const getCurrentLocation = (): Promise<UserLocation> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            // Try to get city name using reverse geocoding
            let city = "Current Location";
            let country = "Unknown";

            if ((window as any).google?.maps?.Geocoder) {
              const geocoder = new (window as any).google.maps.Geocoder();
              const result = await new Promise((resolve, reject) => {
                geocoder.geocode(
                  { location: { lat: latitude, lng: longitude } },
                  (results: any, status: any) => {
                    if (status === 'OK' && results[0]) resolve(results[0]);
                    else reject(status);
                  }
                );
              });

              const addressComponents = (result as any).address_components;
              for (const component of addressComponents) {
                if (component.types.includes('locality')) {
                  city = component.long_name;
                }
                if (component.types.includes('country')) {
                  country = component.long_name;
                }
              }
            }

            resolve({ lat: latitude, lng: longitude, city, country });
          } catch (err) {
            // Even if geocoding fails, we have coordinates
            resolve({ lat: latitude, lng: longitude, city: "Current Location", country: "Unknown" });
          }
        },
        (error) => {
          reject(new Error("Location access denied. Please enable location services."));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    });
  };

  const generateDemandZones = (centerLat: number, centerLng: number): DemandZone[] => {
    const zones: DemandZone[] = [];
    const numZones = 8 + Math.floor(Math.random() * 4); // 8-12 zones
    const radius = 0.05; // ~5km radius

    for (let i = 0; i < numZones; i++) {
      const angle = (i * 2 * Math.PI) / numZones + (Math.random() - 0.5) * 0.5;
      const distance = radius * (0.3 + Math.random() * 0.7);
      
      const lat = centerLat + distance * Math.cos(angle);
      const lng = centerLng + distance * Math.sin(angle);
      
      const activeDrivers = Math.floor(Math.random() * 25) + 5;
      const activeRides = Math.floor(Math.random() * 40) + 10;
      const avgWaitTime = Math.floor(Math.random() * 12) + 3;
      const surgeMultiplier = 1.0 + (Math.random() * 2);
      
      const demandRatio = activeRides / activeDrivers;
      let demandLevel: "low" | "medium" | "high" | "critical";
      
      if (demandRatio > 3) demandLevel = "critical";
      else if (demandRatio > 2) demandLevel = "high";
      else if (demandRatio > 1.5) demandLevel = "medium";
      else demandLevel = "low";

      zones.push({
        id: `zone_${i}`,
        lat,
        lng,
        name: `Zone ${i + 1}`,
        activeDrivers,
        activeRides,
        avgWaitTime,
        surgeMultiplier: parseFloat(surgeMultiplier.toFixed(1)),
        demandLevel
      });
    }

    return zones;
  };

  // Initialize map when user location and zones are available
  useEffect(() => {
    if (!userLocation || !demandZones.length || !mapRef.current || mapInstance) return;
    
    initializeMap();
  }, [userLocation, demandZones]);

  const initializeMap = () => {
    if (!mapRef.current || !(window as any).google?.maps) return;

    console.log('Creating Google Map...');

    // Create map
    const map = new (window as any).google.maps.Map(mapRef.current, {
      zoom: 13,
      center: { lat: userLocation!.lat, lng: userLocation!.lng },
      mapTypeId: 'roadmap',
      zoomControl: true,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true
    });

    // Add user location marker
    new (window as any).google.maps.Marker({
      position: { lat: userLocation!.lat, lng: userLocation!.lng },
      map: map,
      title: "Your Location",
      icon: {
        path: (window as any).google.maps.SymbolPath.CIRCLE,
        fillColor: "#4285F4",
        fillOpacity: 1,
        scale: 8,
        strokeColor: "#ffffff",
        strokeWeight: 2
      }
    });

    // Create heat map data
    const heatMapData: any[] = [];
    
    demandZones.forEach(zone => {
      const weight = Math.min(zone.activeRides / Math.max(zone.activeDrivers, 1) * 0.5, 1.0);
      
      // Main point
      heatMapData.push({
        location: new (window as any).google.maps.LatLng(zone.lat, zone.lng),
        weight: Math.max(weight, 0.2)
      });
      
      // Surrounding points for better heat distribution
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI * 2) / 4;
        const offsetRadius = 0.003; // ~300m
        const offsetLat = zone.lat + offsetRadius * Math.cos(angle);
        const offsetLng = zone.lng + offsetRadius * Math.sin(angle);
        
        heatMapData.push({
          location: new (window as any).google.maps.LatLng(offsetLat, offsetLng),
          weight: weight * 0.4
        });
      }
    });

    // Create heat map layer
    if ((window as any).google.maps.visualization) {
      const heatmap = new (window as any).google.maps.visualization.HeatmapLayer({
        data: heatMapData,
        map: map,
        radius: 50,
        opacity: 0.7
      });
      setHeatMapLayer(heatmap);
    }

    // Add zone markers
    demandZones.forEach(zone => {
      const color = getDemandColor(zone.demandLevel);
      
      const marker = new (window as any).google.maps.Marker({
        position: { lat: zone.lat, lng: zone.lng },
        map: map,
        title: zone.name,
        icon: {
          path: (window as any).google.maps.SymbolPath.CIRCLE,
          fillColor: color,
          fillOpacity: 0.8,
          scale: 12,
          strokeColor: "#ffffff",
          strokeWeight: 2
        }
      });

      const infoWindow = new (window as any).google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">${zone.name}</h3>
            <div style="font-size: 14px;">
              <div><strong>Active Drivers:</strong> ${zone.activeDrivers}</div>
              <div><strong>Active Rides:</strong> ${zone.activeRides}</div>
              <div><strong>Avg Wait:</strong> ${zone.avgWaitTime} min</div>
              <div><strong>Surge:</strong> ${zone.surgeMultiplier}x</div>
              <div><strong>Demand:</strong> ${zone.demandLevel.toUpperCase()}</div>
            </div>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
        setSelectedZone(zone);
      });
    });

    setMapInstance(map);
    console.log('Map initialized successfully');
  };

  const getDemandColor = (level: string): string => {
    switch (level) {
      case "critical": return "#ef4444";
      case "high": return "#f97316";
      case "medium": return "#eab308";
      case "low": return "#22c55e";
      default: return "#6b7280";
    }
  };

  const getTotalStats = () => {
    const totalDrivers = demandZones.reduce((sum, zone) => sum + zone.activeDrivers, 0);
    const totalRides = demandZones.reduce((sum, zone) => sum + zone.activeRides, 0);
    const avgWaitTime = Math.round(demandZones.reduce((sum, zone) => sum + zone.avgWaitTime, 0) / demandZones.length);
    
    return { totalDrivers, totalRides, avgWaitTime };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <div className="text-xl font-semibold text-gray-800">Loading Heat Map...</div>
          <div className="text-gray-600 mt-2">Getting your location and loading maps...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <div className="text-xl font-semibold text-gray-800 mb-4">Unable to Load Heat Map</div>
          <div className="text-gray-600 mb-6">{error}</div>
          <Button onClick={initializeMapAndLocation} className="bg-blue-600 hover:bg-blue-700">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const stats = getTotalStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => navigate("/")} 
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
            <Button 
              onClick={() => window.history.back()} 
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800">City Heat Map</h1>
            <p className="text-gray-600">
              {userLocation ? `${userLocation.city}, ${userLocation.country}` : 'Loading location...'}
            </p>
          </div>
          <div className="w-32"></div> {/* Spacer for centering */}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalRides}</div>
                <div className="text-sm text-gray-600">Active Rides</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Car className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalDrivers}</div>
                <div className="text-sm text-gray-600">Active Drivers</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.avgWaitTime} min</div>
                <div className="text-sm text-gray-600">Avg Wait Time</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "map" ? "default" : "outline"}
            onClick={() => setActiveTab("map")}
            className="flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Heat Map View
          </Button>
          <Button
            variant={activeTab === "list" ? "default" : "outline"}
            onClick={() => setActiveTab("list")}
            className="flex items-center gap-2"
          >
            <List className="w-4 h-4" />
            Zone Details
          </Button>
        </div>

        {/* Content */}
        {activeTab === "map" && (
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Live Demand Heat Map
                <div className="ml-auto flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-500">Live</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative">
                <div 
                  ref={mapRef}
                  className="w-full h-[600px] rounded-b-lg"
                />
                
                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-black/80 text-white rounded-lg p-4 z-10">
                  <div className="text-sm font-semibold mb-3">Demand Levels</div>
                  <div className="space-y-2">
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
        )}

        {activeTab === "list" && (
          <div className="space-y-4">
            {demandZones
              .sort((a, b) => b.activeRides - a.activeRides)
              .map((zone) => (
                <Card key={zone.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{zone.name}</h3>
                        <p className="text-sm text-gray-500">
                          {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                        </p>
                      </div>
                      <Badge 
                        variant={zone.demandLevel === "critical" ? "destructive" : 
                               zone.demandLevel === "high" ? "default" : "secondary"}
                      >
                        {zone.demandLevel.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium">{zone.activeDrivers}</div>
                          <div className="text-xs text-gray-500">Drivers</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-orange-500" />
                        <div>
                          <div className="text-sm font-medium">{zone.activeRides}</div>
                          <div className="text-xs text-gray-500">Rides</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-500" />
                        <div>
                          <div className="text-sm font-medium">{zone.avgWaitTime} min</div>
                          <div className="text-xs text-gray-500">Wait</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Navigation className="w-4 h-4 text-green-500" />
                        <div>
                          <div className="text-sm font-medium">{zone.surgeMultiplier}x</div>
                          <div className="text-xs text-gray-500">Surge</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}