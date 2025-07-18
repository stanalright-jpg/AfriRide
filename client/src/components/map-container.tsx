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
  center = { lat: -25.7461, lng: 28.1881 }, // Pretoria, South Africa
  markers = []
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Show enhanced placeholder until Google Maps API key is provided
    setIsLoaded(true);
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
      {/* Enhanced Interactive Map Placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-100 via-blue-100 to-orange-50 relative">
        {/* Map Grid Pattern */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)`,
          backgroundSize: '20px 20px'
        }} />
        
        {/* Location Markers */}
        <div className="absolute top-16 left-12 w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg border-2 border-white" title="Pickup Location" />
        {showRoute && <div className="absolute bottom-16 right-12 w-4 h-4 bg-red-500 rounded-full animate-pulse shadow-lg border-2 border-white" title="Dropoff Location" />}
        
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
              {showRoute ? "Route Preview Ready" : "Interactive Map Available"}
            </p>
            {showRoute && (
              <p className="text-orange-500 text-sm mt-1 font-medium">12.5 km • 25 min</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Map Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 space-y-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0 bg-white shadow-md hover:bg-gray-50"
          >
            <Plus className="w-4 h-4 text-gray-600" />
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0 bg-white shadow-md hover:bg-gray-50"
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
