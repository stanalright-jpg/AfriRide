import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Car, UtensilsCrossed, Package, Truck } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/simple-context";
import { useLanguage } from "@/contexts/simple-context";

export default function ServiceSelection() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  const services = [
    {
      id: "ride",
      title: "Book a Ride",
      description: "Get from A to B quickly and safely",
      icon: Car,
      color: "bg-orange-500",
      route: "/ride-request"
    },
    {
      id: "food",
      title: "Order Food",
      description: "Delicious meals delivered to your door",
      icon: UtensilsCrossed,
      color: "bg-red-500",
      route: "/food-delivery"
    },
    {
      id: "parcel",
      title: "Send a Parcel",
      description: "Quick delivery of documents and small items",
      icon: Package,
      color: "bg-blue-500",
      route: "/parcel-delivery"
    },
    {
      id: "large_delivery",
      title: "Move Big Stuff",
      description: "Furniture and large item transportation",
      icon: Truck,
      color: "bg-green-600",
      route: "/large-delivery"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}!</h1>
            <p className="text-gray-600">What would you like to do today?</p>
          </div>
        </div>
      </div>

      {/* Service Grid */}
      <div className="px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {services.map((service) => {
            const IconComponent = service.icon;
            return (
              <Card 
                key={service.id} 
                className="cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                onClick={() => setLocation(service.route)}
              >
                <CardContent className="p-8">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className={`${service.color} w-16 h-16 rounded-full flex items-center justify-center`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.title}</h3>
                      <p className="text-gray-600">{service.description}</p>
                    </div>
                    <Button 
                      className={`${service.color} hover:opacity-90 w-full`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(service.route);
                      }}
                    >
                      Get Started
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-6 py-4">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your AfriRide</h3>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-xl font-bold text-orange-500">12</p>
              <p className="text-xs text-gray-600">Rides</p>
            </div>
            <div>
              <p className="text-xl font-bold text-red-500">5</p>
              <p className="text-xs text-gray-600">Food</p>
            </div>
            <div>
              <p className="text-xl font-bold text-blue-500">3</p>
              <p className="text-xs text-gray-600">Parcels</p>
            </div>
            <div>
              <p className="text-xl font-bold text-green-600">1</p>
              <p className="text-xs text-gray-600">Moves</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Space */}
      <div className="h-20"></div>
    </div>
  );
}