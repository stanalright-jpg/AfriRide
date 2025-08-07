import { useEffect, useRef, useState } from "react";
import { MapPin, Plus, Minus, Crosshair, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapContainerProps {
  height?: string;
  showRoute?: boolean;
  showControls?: boolean;
  center?: { lat: number; lng: number };
  markers?: Array<{ lat: number; lng: number; type: "pickup" | "dropoff" | "driver" }>;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export function MapContainer({ 
  height = "h-64", 
  showRoute = false, 
  showControls = true,
  center = { lat: -25.7461, lng: 28.1881 }, // Default South Africa center
  markers = []
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load Google Maps script with the provided API key
    if (!window.google && !document.querySelector('script[src*="maps.googleapis.com"]')) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDvlPwDrCij7DI0N6tV-SncSZL8GyZKBNw&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.google && window.google.maps) {
          initializeMap();
        } else {
          console.log("Google Maps API failed to load, using fallback");
          setIsLoaded(true);
        }
      };
      script.onerror = () => {
        console.log("Google Maps script failed to load, using fallback");
        setIsLoaded(true);
      };
      document.head.appendChild(script);
    } else if (window.google && window.google.maps) {
      initializeMap();
    } else {
      // Fallback for when API is not available
      setIsLoaded(true);
    }
  }, []);

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return;

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: center,
      zoom: 13,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        }
      ],
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    setMap(mapInstance);
    setIsLoaded(true);

    // Add markers
    markers.forEach((marker, index) => {
      const markerIcon = {
        pickup: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
        dropoff: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
        driver: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
      };

      new window.google.maps.Marker({
        position: { lat: marker.lat, lng: marker.lng },
        map: mapInstance,
        icon: markerIcon[marker.type],
        title: marker.type.charAt(0).toUpperCase() + marker.type.slice(1)
      });
    });

    // Add route if needed
    if (showRoute && markers.length >= 2) {
      const directionsService = new window.google.maps.DirectionsService();
      const directionsRenderer = new window.google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#FF6B35',
          strokeWeight: 4
        }
      });

      directionsRenderer.setMap(mapInstance);

      const pickup = markers.find(m => m.type === 'pickup');
      const dropoff = markers.find(m => m.type === 'dropoff');

      if (pickup && dropoff) {
        directionsService.route({
          origin: { lat: pickup.lat, lng: pickup.lng },
          destination: { lat: dropoff.lat, lng: dropoff.lng },
          travelMode: window.google.maps.TravelMode.DRIVING,
        }, (result: any, status: any) => {
          if (status === 'OK') {
            directionsRenderer.setDirections(result);
          }
        });
      }
    }
  };

  useEffect(() => {
    if (map && markers.length > 0) {
      initializeMap();
    }
  }, [center, markers, map]);

  return (
    <div className={`bg-gray-200 rounded-xl ${height} relative overflow-hidden`}>
      {/* Google Maps Container */}
      <div ref={mapRef} className="w-full h-full rounded-xl" />
      
      {/* Enhanced Fallback Map when Google Maps API is not activated */}
      {(!map && isLoaded) && (
        <div className="absolute inset-0 bg-gradient-to-br from-green-100 via-blue-100 to-orange-50 relative rounded-xl">
          {/* Map Grid Pattern */}
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          {/* Location Markers */}
          {markers.map((marker, index) => (
            <div 
              key={`marker-${marker.type}-${index}`}
              className={`absolute w-4 h-4 rounded-full animate-pulse shadow-lg border-2 border-white ${
                marker.type === 'pickup' ? 'bg-green-500 top-16 left-12' :
                marker.type === 'dropoff' ? 'bg-red-500 bottom-16 right-12' :
                'bg-blue-500 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
              }`}
              title={`${marker.type.charAt(0).toUpperCase() + marker.type.slice(1)} Location`}
            />
          ))}
          
          {/* Route Line for Demo */}
          {showRoute && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <path
                d="M 60 80 Q 120 100 180 120 Q 220 140 260 160"
                stroke="#FF6B35"
                strokeWidth="3"
                fill="none"
                strokeDasharray="5,5"
                className="animate-pulse"
              />
            </svg>
          )}
          
          {/* Center Info */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center bg-white/90 rounded-lg p-4 shadow-lg">
              <MapPin className="text-orange-500 w-8 h-8 mx-auto mb-2" />
              <p className="text-gray-700 font-medium">Pretoria, South Africa</p>
              <p className="text-gray-500 text-sm">
                {showRoute ? "Route Preview Ready" : "Map View Available"}
              </p>
              {showRoute && (
                <p className="text-orange-500 text-sm mt-1 font-medium">12.5 km • 25 min</p>
              )}
              <p className="text-xs text-gray-400 mt-2">Google Maps API activation pending</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Loading State */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center rounded-xl">
          <div className="text-center">
            <Navigation className="text-orange-500 w-12 h-12 mx-auto mb-2 animate-spin" />
            <p className="text-gray-700 font-medium">Loading Maps...</p>
            <p className="text-gray-500 text-sm">Pretoria, South Africa</p>
          </div>
        </div>
      )}
      
      {/* Map Controls */}
      {showControls && isLoaded && (
        <div className="absolute top-4 right-4 space-y-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0 bg-white shadow-md hover:bg-gray-50"
            onClick={() => map ? map.setZoom(map.getZoom() + 1) : console.log('Zoom in')}
          >
            <Plus className="w-4 h-4 text-gray-600" />
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0 bg-white shadow-md hover:bg-gray-50"
            onClick={() => map ? map.setZoom(map.getZoom() - 1) : console.log('Zoom out')}
          >
            <Minus className="w-4 h-4 text-gray-600" />
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0 bg-white shadow-md hover:bg-gray-50"
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((position) => {
                  console.log('Current location:', position.coords);
                  if (map) {
                    const pos = {
                      lat: position.coords.latitude,
                      lng: position.coords.longitude,
                    };
                    map.setCenter(pos);
                    map.setZoom(15);
                    
                    new window.google.maps.Marker({
                      position: pos,
                      map: map,
                      title: "Your Current Location",
                      icon: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                    });
                  }
                });
              }
            }}
          >
            <Crosshair className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      )}
    </div>
  );
}
