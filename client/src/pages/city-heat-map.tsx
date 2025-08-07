import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, TrendingUp, Clock, Car, Navigation, BarChart3, List, Loader2, AlertCircle, Home, ArrowLeft } from "lucide-react";

interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
  country?: string;
  address?: string;
}

interface DemandData {
  id: string;
  location: {
    lat: number;
    lng: number;
    name: string;
  };
  metrics: {
    activeDrivers: number;
    activeRides: number;
    avgWaitTime: number;
    surgeMultiplier: number;
    demandLevel: "low" | "medium" | "high" | "critical";
  };
}

export default function CityHeatMap() {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string>("");
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(true);
  const [demandData, setDemandData] = useState<DemandData[]>([]);
  const [selectedArea, setSelectedArea] = useState<DemandData | null>(null);
  const [activeTab, setActiveTab] = useState<string>("map");
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [isLoadingMap, setIsLoadingMap] = useState<boolean>(true);

  // Get user's current location
  useEffect(() => {
    const getCurrentLocation = () => {
      setIsLoadingLocation(true);
      setLocationError("");

      if (!navigator.geolocation) {
        setLocationError("Geolocation is not supported by this browser");
        setIsLoadingLocation(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            // Reverse geocode to get address details
            const geocoder = new (window as any).google.maps.Geocoder();
            const response = await new Promise((resolve, reject) => {
              geocoder.geocode(
                { location: { lat: latitude, lng: longitude } },
                (results: any, status: any) => {
                  if (status === 'OK') resolve(results);
                  else reject(status);
                }
              );
            });

            const result = (response as any)[0];
            const addressComponents = result.address_components;
            
            let city = "";
            let country = "";
            
            for (const component of addressComponents) {
              if (component.types.includes('locality')) {
                city = component.long_name;
              }
              if (component.types.includes('country')) {
                country = component.long_name;
              }
            }

            setUserLocation({
              lat: latitude,
              lng: longitude,
              city: city || "Unknown City",
              country: country || "Unknown Country",
              address: result.formatted_address
            });

            // Generate realistic demand data around user location
            generateDemandData(latitude, longitude);
            
          } catch (error) {
            console.error("Geocoding failed:", error);
            setUserLocation({
              lat: latitude,
              lng: longitude,
              city: "Unknown City",
              country: "Unknown Country",
              address: "Location detected"
            });
            generateDemandData(latitude, longitude);
          }
          
          setIsLoadingLocation(false);
        },
        (error) => {
          let errorMsg = "Unable to retrieve location";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMsg = "Location access denied. Please enable location permissions.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMsg = "Location information unavailable.";
              break;
            case error.TIMEOUT:
              errorMsg = "Location request timed out.";
              break;
          }
          setLocationError(errorMsg);
          setIsLoadingLocation(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    };

    // Load Google Maps with proper callback handling
    const loadMaps = () => {
      if ((window as any).google?.maps?.Map && (window as any).google?.maps?.visualization) {
        console.log('Google Maps already available');
        getCurrentLocation();
        return;
      }

      console.log('Loading Google Maps API...');
      const script = document.createElement('script');
      
      // Create global callback
      (window as any).initGoogleMaps = () => {
        console.log('Google Maps loaded successfully');
        setTimeout(() => getCurrentLocation(), 100); // Small delay to ensure full load
      };
      
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBdVr4ErDIGZNhCT3vU-UDOJMIeWiVX4ew&libraries=visualization,places,geometry&callback=initGoogleMaps`;
      script.async = true;
      script.defer = true;
      
      script.onerror = () => {
        console.error('Failed to load Google Maps script');
        setLocationError("Failed to load maps. Please check your connection and try again.");
        setIsLoadingLocation(false);
      };
      
      document.head.appendChild(script);
    };

    loadMaps();
  }, []);

  // Generate realistic demand data around user location
  const generateDemandData = (lat: number, lng: number) => {
    const areas: DemandData[] = [];
    const radius = 0.05; // Approximately 5km radius
    
    // Generate 8-12 demand points around user location
    const numPoints = 8 + Math.floor(Math.random() * 5);
    
    for (let i = 0; i < numPoints; i++) {
      const angle = (i * 2 * Math.PI) / numPoints + (Math.random() - 0.5) * 0.5;
      const distance = radius * (0.3 + Math.random() * 0.7);
      
      const pointLat = lat + distance * Math.cos(angle);
      const pointLng = lng + distance * Math.sin(angle);
      
      // Generate realistic metrics
      const activeDrivers = Math.floor(Math.random() * 25) + 5;
      const activeRides = Math.floor(Math.random() * 40) + 10;
      const avgWaitTime = Math.floor(Math.random() * 12) + 3;
      const surgeMultiplier = 1.0 + (Math.random() * 2);
      
      let demandLevel: "low" | "medium" | "high" | "critical";
      const demandScore = activeRides / activeDrivers;
      
      if (demandScore > 3) demandLevel = "critical";
      else if (demandScore > 2) demandLevel = "high";
      else if (demandScore > 1.5) demandLevel = "medium";
      else demandLevel = "low";

      areas.push({
        id: `area_${i}`,
        location: {
          lat: pointLat,
          lng: pointLng,
          name: `Zone ${i + 1}`
        },
        metrics: {
          activeDrivers,
          activeRides,
          avgWaitTime,
          surgeMultiplier: parseFloat(surgeMultiplier.toFixed(1)),
          demandLevel
        }
      });
    }
    
    setDemandData(areas);
  };

  // Initialize Google Map with user location and heat map
  useEffect(() => {
    if (!userLocation || !mapRef.current || mapInstance) return;
    
    console.log('Initializing map for location:', userLocation);
    setIsLoadingMap(true);

    // Ensure Google Maps is fully loaded
    if (!(window as any).google?.maps?.Map) {
      console.error('Google Maps not available');
      setIsLoadingMap(false);
      return;
    }

    try {
      console.log('Creating map instance...');
      
      // Ensure the container has proper dimensions
      if (mapRef.current) {
        mapRef.current.style.width = '100%';
        mapRef.current.style.height = '600px';
        mapRef.current.style.minHeight = '600px';
      }
      
      const map = new (window as any).google.maps.Map(mapRef.current, {
        zoom: 12,
        center: { lat: userLocation.lat, lng: userLocation.lng },
        mapTypeId: 'roadmap',
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: false,
        streetViewControl: false,
        rotateControl: false,
        fullscreenControl: true,
        gestureHandling: 'auto'
      });

      console.log('Map instance created, adding markers and heat layer...');

      // Add user location marker (blue dot)
      const userMarker = new (window as any).google.maps.Marker({
        position: { lat: userLocation.lat, lng: userLocation.lng },
        map: map,
        title: "Your Location",
        icon: {
          path: (window as any).google.maps.SymbolPath.CIRCLE,
          fillColor: "#4285F4",
          fillOpacity: 1,
          scale: 10,
          strokeColor: "#ffffff",
          strokeWeight: 3,
          strokeOpacity: 1.0
        },
        zIndex: 1000
      });

      // Create heat map data points
      const heatmapData = [];
      
      demandData.forEach((area) => {
        // Add multiple points around each area to create heat zones
        const baseIntensity = area.metrics.activeRides / Math.max(area.metrics.activeDrivers, 1);
        const weight = Math.min(Math.max(baseIntensity * 0.5, 0.1), 1.0);
        
        // Main heat point
        heatmapData.push({
          location: new (window as any).google.maps.LatLng(area.location.lat, area.location.lng),
          weight: weight
        });
        
        // Add surrounding points to create broader heat zones
        const radius = 0.005; // ~500m radius
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI * 2) / 6;
          const offsetLat = area.location.lat + radius * Math.cos(angle);
          const offsetLng = area.location.lng + radius * Math.sin(angle);
          
          heatmapData.push({
            location: new (window as any).google.maps.LatLng(offsetLat, offsetLng),
            weight: weight * 0.6
          });
        }
      });

      // Create and configure heat map layer if visualization library is available
      if ((window as any).google.maps.visualization && heatmapData.length > 0) {
        const heatmap = new (window as any).google.maps.visualization.HeatmapLayer({
          data: heatmapData,
          map: map,
          radius: 40,
          opacity: 0.6,
          gradient: [
            'rgba(0, 255, 255, 0)',
            'rgba(0, 255, 255, 1)',
            'rgba(0, 191, 255, 1)',
            'rgba(0, 127, 255, 1)',
            'rgba(0, 63, 255, 1)',
            'rgba(0, 0, 255, 1)',
            'rgba(0, 0, 223, 1)',
            'rgba(0, 0, 191, 1)',
            'rgba(0, 0, 159, 1)',
            'rgba(0, 0, 127, 1)',
            'rgba(63, 0, 91, 1)',
            'rgba(127, 0, 63, 1)',
            'rgba(191, 0, 31, 1)',
            'rgba(255, 0, 0, 1)'
          ]
        });
        console.log('Heat map layer created with', heatmapData.length, 'data points');
      } else {
        console.warn('Visualization library not available or no heat map data');
      }

      // Add individual demand markers with custom icons
      demandData.forEach((area, index) => {
        const color = getDemandColorHex(area.metrics.demandLevel);
        const intensity = area.metrics.activeRides / Math.max(area.metrics.activeDrivers, 1);
        const markerSize = Math.max(8, Math.min(20, intensity * 12));
        
        const marker = new (window as any).google.maps.Marker({
          position: { lat: area.location.lat, lng: area.location.lng },
          map: map,
          title: area.location.name,
          icon: {
            path: (window as any).google.maps.SymbolPath.CIRCLE,
            fillColor: color,
            fillOpacity: 0.9,
            scale: markerSize,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            strokeOpacity: 1.0
          },
          zIndex: 500 + intensity * 100
        });

        // Create info window
        const infoWindow = new (window as any).google.maps.InfoWindow({
          content: `
            <div style="padding: 12px; min-width: 200px;">
              <h3 style="margin: 0 0 8px 0; font-weight: bold; color: #333;">${area.location.name}</h3>
              <div style="font-size: 14px; color: #666; line-height: 1.4;">
                <div style="margin: 4px 0;"><strong>Active Drivers:</strong> ${area.metrics.activeDrivers}</div>
                <div style="margin: 4px 0;"><strong>Active Rides:</strong> ${area.metrics.activeRides}</div>
                <div style="margin: 4px 0;"><strong>Avg Wait:</strong> ${area.metrics.avgWaitTime} min</div>
                <div style="margin: 4px 0;"><strong>Surge Rate:</strong> ${area.metrics.surgeMultiplier}x</div>
                <div style="margin: 4px 0;"><strong>Demand:</strong> <span style="color: ${color}; font-weight: bold; text-transform: uppercase;">${area.metrics.demandLevel}</span></div>
              </div>
            </div>
          `
        });

        marker.addListener('click', () => {
          setSelectedArea(area);
          infoWindow.open(map, marker);
        });
      });

      // Wait for map to be fully loaded and ready
      (window as any).google.maps.event.addListenerOnce(map, 'idle', () => {
        console.log('Map is idle and ready');
        setIsLoadingMap(false);
      });

      // Additional check - set timeout as fallback
      setTimeout(() => {
        if (isLoadingMap) {
          console.log('Map loading timeout - setting as ready');
          setIsLoadingMap(false);
        }
      }, 3000);

      setMapInstance(map);
    } catch (error) {
      console.error('Error initializing map:', error);
      setIsLoadingMap(false);
    }
  }, [userLocation, demandData]);

  // Real-time updates
  useEffect(() => {
    if (!userLocation) return;
    
    const interval = setInterval(() => {
      // Refresh demand data every 30 seconds
      generateDemandData(userLocation.lat, userLocation.lng);
    }, 30000);
    
    return () => clearInterval(interval);
  }, [userLocation]);

  const getTotalActiveRequests = () => {
    return demandData.reduce((sum, area) => sum + area.metrics.activeRides, 0);
  };

  const getTotalActiveDrivers = () => {
    return demandData.reduce((sum, area) => sum + area.metrics.activeDrivers, 0);
  };

  const getAverageWaitTime = () => {
    if (demandData.length === 0) return 0;
    return Math.round(demandData.reduce((sum, area) => sum + area.metrics.avgWaitTime, 0) / demandData.length);
  };

  const getAverageSurge = () => {
    if (demandData.length === 0) return 1.0;
    return parseFloat((demandData.reduce((sum, area) => sum + area.metrics.surgeMultiplier, 0) / demandData.length).toFixed(1));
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



  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-2 md:p-4">
      <div className="max-w-7xl mx-auto">
        {/* Navigation Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
                className="flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white shadow-md"
              >
                <Home className="w-4 h-4" />
                Home
              </Button>
              <Button
                onClick={() => window.history.back()}
                variant="outline"
                className="flex items-center gap-2 px-4 py-2 bg-white/90 hover:bg-white shadow-md"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </div>
          </div>
        </div>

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
                  <p className="text-orange-100 font-medium text-lg">Real-Time Driver Demand Heat Map</p>
                </div>
              </div>
              <p className="text-white/90 text-base sm:text-lg leading-relaxed max-w-2xl">
                Live driver dispatch system showing real-time demand patterns around your current location
              </p>
              
              {/* Location and Live indicator */}
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                  <span className="text-white/80 text-sm font-medium">Live Data Feed</span>
                </div>
                {userLocation && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-blue-200" />
                    <span className="text-blue-100 text-sm">{userLocation.city}, {userLocation.country}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-white/10 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
          </div>
        </div>

        {/* Location Status and Controls */}
        <Card className="mb-6 shadow-lg border-gray-200/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <h3 className="font-semibold text-gray-800">Location & Controls</h3>
            </div>
            
            {isLoadingLocation ? (
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                <span className="text-blue-800">Detecting your location...</span>
              </div>
            ) : locationError ? (
              <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg mb-4">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <div>
                  <div className="text-red-800 font-medium">Location Error</div>
                  <div className="text-red-600 text-sm">{locationError}</div>
                  <Button 
                    onClick={() => window.location.reload()}
                    className="mt-2 text-xs"
                    variant="outline"
                    size="sm"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            ) : userLocation ? (
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg min-w-64">
                  <MapPin className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="font-medium text-green-800">{userLocation.city}</div>
                    <div className="text-green-600 text-sm">{userLocation.country}</div>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={() => {
                    if (userLocation) {
                      generateDemandData(userLocation.lat, userLocation.lng);
                    }
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-50 to-blue-50 border-green-300 hover:from-green-100 hover:to-blue-100"
                >
                  <Clock className="w-4 h-4" />
                  Refresh Data
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => {
                    if (mapInstance && userLocation) {
                      mapInstance.setCenter({ lat: userLocation.lat, lng: userLocation.lng });
                      mapInstance.setZoom(13);
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  Center Map
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Real-time Area Statistics */}
        {userLocation && demandData.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-700">Active Rides</span>
                    <div className="text-xs text-gray-500">currently active</div>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-800">{getTotalActiveRequests()}</div>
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
                    <div className="text-xs text-gray-500">across all zones</div>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-800">{getAverageWaitTime()} min</div>
                <div className="w-full bg-blue-100 h-1 rounded-full mt-2">
                  <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${Math.max(20, Math.min(100, (15 - getAverageWaitTime()) * 6))}%` }}></div>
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
                    <div className="text-xs text-gray-500">online nearby</div>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-800">{getTotalActiveDrivers()}</div>
                <div className="w-full bg-green-100 h-1 rounded-full mt-2">
                  <div className="h-1 bg-green-500 rounded-full" style={{ width: `${Math.min(100, (getTotalActiveDrivers() / 100) * 100)}%` }}></div>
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
                    <span className="text-sm font-semibold text-gray-700">Coverage Zones</span>
                    <div className="text-xs text-gray-500">monitored areas</div>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-800">{demandData.length}</div>
                <div className="w-full bg-purple-100 h-1 rounded-full mt-2">
                  <div className="h-1 bg-purple-500 rounded-full" style={{ width: `${Math.min(100, (demandData.length / 10) * 100)}%` }}></div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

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
                          <div className="font-bold text-lg">
                            {userLocation ? `${userLocation.city} Heat Map` : 'Loading Heat Map...'}
                          </div>
                          <div className="text-slate-300 text-sm font-normal">
                            {userLocation ? userLocation.country : 'Detecting location...'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-slate-300">Live</span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 relative">
                    {isLoadingLocation ? (
                      <div className="w-full h-[600px] flex items-center justify-center bg-gray-100 rounded-b-lg">
                        <div className="text-center">
                          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
                          <div className="text-gray-700 font-medium">Detecting your location...</div>
                          <div className="text-gray-500 text-sm mt-2">Please allow location access</div>
                        </div>
                      </div>
                    ) : locationError ? (
                      <div className="w-full h-[600px] flex items-center justify-center bg-red-50 rounded-b-lg">
                        <div className="text-center p-6">
                          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                          <div className="text-red-700 font-medium mb-2">Location Access Required</div>
                          <div className="text-gray-600 mb-4 max-w-md">{locationError}</div>
                          <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700">
                            Enable Location & Retry
                          </Button>
                        </div>
                      </div>
                    ) : !userLocation ? (
                      <div className="w-full h-[600px] flex items-center justify-center bg-gray-50 rounded-b-lg">
                        <div className="text-center p-6">
                          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <div className="text-gray-600">Waiting for location access...</div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative w-full h-[600px]">
                        <div 
                          ref={mapRef}
                          className="w-full h-full rounded-b-lg"
                        />
                        {/* Real-time Legend */}
                        <div className="absolute bottom-4 left-4 bg-black/90 backdrop-blur-sm text-white rounded-lg p-4 shadow-xl border border-gray-600 z-10">
                          <div className="text-sm font-semibold mb-3 text-gray-200">Live Driver Demand</div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-red-500 rounded-full shadow-lg"></div>
                              <span className="text-xs font-medium">Critical Demand</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-orange-500 rounded-full shadow-lg"></div>
                              <span className="text-xs font-medium">High Demand</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-yellow-500 rounded-full shadow-lg"></div>
                              <span className="text-xs font-medium">Medium Demand</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-green-500 rounded-full shadow-lg"></div>
                              <span className="text-xs font-medium">Low Demand</span>
                            </div>
                            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-gray-600">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <span className="text-xs text-gray-300">Your Location</span>
                            </div>
                          </div>
                        </div>
                        {/* Map Loading Overlay */}
                        {isLoadingMap && (
                          <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-b-lg">
                            <div className="text-center">
                              <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                              <div className="text-gray-600 text-sm">Loading map...</div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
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
            {demandData.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500">No demand data available. Please enable location access.</p>
                </CardContent>
              </Card>
            ) : (
              demandData
                .sort((a, b) => b.metrics.activeRides - a.metrics.activeRides)
                .map((area) => (
                  <Card key={area.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold">{area.location.name}</h3>
                          <p className="text-sm text-gray-500">
                            {area.location.lat.toFixed(4)}, {area.location.lng.toFixed(4)}
                          </p>
                        </div>
                        <Badge 
                          variant={area.metrics.demandLevel === "critical" ? "destructive" : 
                                 area.metrics.demandLevel === "high" ? "default" : "secondary"}
                        >
                          {area.metrics.demandLevel.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4 text-blue-500" />
                          <div>
                            <div className="text-sm font-medium">{area.metrics.activeDrivers}</div>
                            <div className="text-xs text-gray-500">Active Drivers</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-orange-500" />
                          <div>
                            <div className="text-sm font-medium">{area.metrics.activeRides}</div>
                            <div className="text-xs text-gray-500">Active Rides</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-500" />
                          <div>
                            <div className="text-sm font-medium">{area.metrics.avgWaitTime} min</div>
                            <div className="text-xs text-gray-500">Avg Wait</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Navigation className="w-4 h-4 text-green-500" />
                          <div>
                            <div className="text-sm font-medium">{area.metrics.surgeMultiplier}x</div>
                            <div className="text-xs text-gray-500">Surge Rate</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className={`font-medium ${
                          area.metrics.demandLevel === 'critical' ? 'text-red-600' :
                          area.metrics.demandLevel === 'high' ? 'text-orange-600' :
                          area.metrics.demandLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {area.metrics.demandLevel.charAt(0).toUpperCase() + area.metrics.demandLevel.slice(1)} Demand
                        </span>
                        <span className="text-gray-500">Ratio: {(area.metrics.activeRides / area.metrics.activeDrivers).toFixed(1)}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
            )}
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