import { useEffect, useRef } from "react";
import { MapPin, Plus, Minus, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapContainerProps {
  height?: string;
  showRoute?: boolean;
  showControls?: boolean;
  center?: { lat: number; lng: number };
  markers?: Array<{ lat: number; lng: number; type: "pickup" | "dropoff" | "driver" }>;
}

export function MapContainer({ 
  height = "h-64", 
  showRoute = false, 
  showControls = true,
  center = { lat: -26.2041, lng: 28.0473 }, // Johannesburg, South Africa
  markers = []
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Mapbox map here when API key is available
    // For now, showing placeholder
    console.log("Map would initialize with:", { center, markers });
  }, [center, markers]);

  return (
    <div className={`bg-gray-200 rounded-xl ${height} relative overflow-hidden`}>
      {/* Enhanced Map Placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="text-orange-500 w-12 h-12 mx-auto mb-2" />
          <p className="text-gray-700 font-medium">Pretoria, South Africa</p>
          <p className="text-gray-500 text-sm">
            {showRoute ? "Route Preview Available" : "Live Map View"}
          </p>
          {showRoute && (
            <p className="text-gray-500 text-sm mt-1">12.5 km • 25 min</p>
          )}
        </div>
      </div>
      
      {/* Enhanced Route visualization for demo */}
      {showRoute && (
        <>
          <div className="absolute top-16 left-12 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <div className="absolute top-20 left-16 w-1 h-8 bg-blue-400 transform rotate-45"></div>
          <div className="absolute top-24 left-20 w-1 h-6 bg-blue-400 transform rotate-12"></div>
          <div className="absolute bottom-20 right-16 w-1 h-6 bg-blue-400 transform -rotate-12"></div>
          <div className="absolute bottom-16 right-12 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
        </>
      )}
      
      {/* Markers for different types */}
      {markers.map((marker, index) => (
        <div 
          key={index}
          className={`absolute w-3 h-3 rounded-full animate-pulse ${
            marker.type === 'pickup' ? 'bg-green-500 top-16 left-12' :
            marker.type === 'dropoff' ? 'bg-red-500 bottom-16 right-12' :
            'bg-blue-500 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
          }`}
        />
      ))}
      
      {/* Map Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 space-y-2">
          <Button size="sm" variant="outline" className="w-10 h-10 p-0 bg-white shadow-md">
            <Plus className="w-4 h-4 text-gray-600" />
          </Button>
          <Button size="sm" variant="outline" className="w-10 h-10 p-0 bg-white shadow-md">
            <Minus className="w-4 h-4 text-gray-600" />
          </Button>
          <Button size="sm" variant="outline" className="w-10 h-10 p-0 bg-white shadow-md">
            <Crosshair className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      )}
    </div>
  );
}
