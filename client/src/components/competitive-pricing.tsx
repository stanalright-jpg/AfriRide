import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, Car, Utensils, ShoppingCart, Package } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

export function CompetitivePricing() {
  const { data: pricing, isLoading } = useQuery({
    queryKey: ["/api/pricing/competitive"],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  if (isLoading || !pricing || typeof pricing !== 'object') {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const services = [
    {
      name: "Ride Base Rate",
      icon: Car,
      afriride: pricing?.afriride?.rideBase || 'R15.00',
      savings: pricing?.savings?.rideBase || '5%',
      unit: ""
    },
    {
      name: "Ride Per KM",
      icon: Car,
      afriride: pricing?.afriride?.ridePerKm || 'R8.50',
      savings: pricing?.savings?.ridePerKm || '5%',
      unit: "/km"
    },
    {
      name: "Food Delivery",
      icon: Utensils,
      afriride: pricing?.afriride?.foodDelivery || 'R12.00',
      savings: pricing?.savings?.foodDelivery || '10%',
      unit: ""
    },
    {
      name: "Grocery Delivery",
      icon: ShoppingCart,
      afriride: pricing?.afriride?.groceryDelivery || 'R15.00',
      savings: pricing?.savings?.groceryDelivery || '15%',
      unit: ""
    },
    {
      name: "Parcel Delivery",
      icon: Package,
      afriride: pricing?.afriride?.parcelDelivery || 'R25.00',
      savings: pricing?.savings?.parcelDelivery || '8%',
      unit: ""
    },
    {
      name: "Scooter Delivery",
      icon: TrendingDown,
      afriride: pricing?.afriride?.scooterDelivery || 'R5.00',
      savings: pricing?.savings?.scooterDelivery || '20%',
      unit: "",
      badge: "ECO"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-green-600" />
          Competitive Pricing - 5% Below Market
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          {services.map((service) => {
            const IconComponent = service.icon;
            return (
              <div key={service.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <IconComponent className="w-5 h-5 text-orange-500" />
                  <span className="font-medium">{service.name}</span>
                  {service.badge && (
                    <Badge variant="outline" className="bg-green-100 text-green-800 text-xs">
                      {service.badge}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(service.afriride, "ZAR")}{service.unit}
                  </span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Save {formatCurrency(service.savings, "ZAR")}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h4 className="font-medium text-orange-900 mb-2">Price Promise</h4>
          <p className="text-sm text-orange-800">
            AfriRide automatically maintains prices 5% below our main competitors (Uber, Bolt, Mr D) 
            to ensure you always get the best value for money.
          </p>
        </div>

        <div className="text-xs text-gray-500 text-center">
          Last updated: {new Date(pricing.afriride.lastUpdated).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}