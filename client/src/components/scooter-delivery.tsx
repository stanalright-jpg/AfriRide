import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bike, 
  Zap, 
  Leaf, 
  Clock, 
  DollarSign, 
  Package,
  Utensils,
  ShoppingCart,
  MapPin,
  TrendingUp
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface ScooterDeliveryProps {
  serviceType: "food" | "grocery" | "parcel";
  distance?: number;
}

export function ScooterDelivery({ serviceType, distance = 3.5 }: ScooterDeliveryProps) {
  const [selectedScooterType, setSelectedScooterType] = useState("standard");

  const scooterTypes = {
    standard: {
      name: "Standard Scooter",
      capacity: "15kg / 50L",
      speed: "45 km/h",
      range: "80km",
      priceMultiplier: 1.0,
      features: ["Basic delivery box", "Weather protection", "GPS tracking"]
    },
    cargo: {
      name: "Cargo Scooter",
      capacity: "40kg / 120L",
      speed: "40 km/h", 
      range: "70km",
      priceMultiplier: 1.3,
      features: ["Large cargo box", "Insulated compartment", "Extra security"]
    },
    electric: {
      name: "Electric Scooter",
      capacity: "20kg / 70L",
      speed: "50 km/h",
      range: "100km",
      priceMultiplier: 0.8,
      features: ["Zero emissions", "Silent operation", "Fast charging"]
    }
  };

  const serviceIcons = {
    food: Utensils,
    grocery: ShoppingCart,
    parcel: Package
  };

  const serviceColors = {
    food: "text-red-600",
    grocery: "text-green-600", 
    parcel: "text-blue-600"
  };

  const basePrices = {
    food: 7.12, // 5% below R7.50
    grocery: 12.83, // 5% below R13.50
    parcel: 7.12 // 5% below R7.50
  };

  const ServiceIcon = serviceIcons[serviceType];
  const currentScooter = scooterTypes[selectedScooterType as keyof typeof scooterTypes];
  const totalPrice = basePrices[serviceType] * currentScooter.priceMultiplier;
  const estimatedTime = Math.ceil((distance / 25) * 60); // Assuming 25km/h average speed

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bike className="w-5 h-5 text-orange-500" />
          Scooter Delivery - {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)}
          <ServiceIcon className={`w-5 h-5 ${serviceColors[serviceType]}`} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(scooterTypes).map(([key, scooter]) => (
            <Card
              key={key}
              className={`cursor-pointer transition-all ${
                selectedScooterType === key 
                  ? "ring-2 ring-orange-500 bg-orange-50" 
                  : "hover:bg-gray-50"
              }`}
              onClick={() => setSelectedScooterType(key)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bike className="w-4 h-4" />
                  <span className="font-medium text-sm">{scooter.name}</span>
                  {key === "electric" && <Leaf className="w-3 h-3 text-green-500" />}
                </div>
                
                <div className="space-y-1 text-xs text-gray-600">
                  <p>Capacity: {scooter.capacity}</p>
                  <p>Speed: {scooter.speed}</p>
                  <p>Range: {scooter.range}</p>
                </div>

                <div className="mt-2">
                  <Badge 
                    variant={selectedScooterType === key ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {formatCurrency(basePrices[serviceType] * scooter.priceMultiplier, "ZAR")}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-orange-500" />
            Delivery Summary
          </h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <div>
                <p className="font-medium">{formatCurrency(totalPrice, "ZAR")}</p>
                <p className="text-xs text-gray-600">Total cost</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <div>
                <p className="font-medium">{estimatedTime} min</p>
                <p className="text-xs text-gray-600">Est. delivery</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-purple-600" />
              <div>
                <p className="font-medium">{distance} km</p>
                <p className="text-xs text-gray-600">Distance</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              <div>
                <p className="font-medium">5% savings</p>
                <p className="text-xs text-gray-600">vs competitors</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Selected Scooter Features:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {currentScooter.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                {feature}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h4 className="font-medium text-orange-900 mb-2">Scooter Delivery Benefits</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-orange-800">
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3" />
              Faster in traffic
            </div>
            <div className="flex items-center gap-2">
              <Leaf className="w-3 h-3" />
              70% lower emissions
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-3 h-3" />
              Lower delivery costs
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3" />
              Better urban access
            </div>
          </div>
        </div>

        <Button className="w-full bg-orange-600 hover:bg-orange-700">
          Book {currentScooter.name} Delivery
        </Button>
      </CardContent>
    </Card>
  );
}