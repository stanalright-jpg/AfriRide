import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { 
  Car, 
  ShoppingCart, 
  Package, 
  UtensilsCrossed,
  MapPin,
  Clock,
  Zap,
  ArrowRight,
  Star,
  TrendingUp,
  ChevronRight
} from "lucide-react";

interface QuickService {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  route: string;
  color: string;
  bgGradient: string;
  isPopular?: boolean;
  estimatedTime?: string;
  badge?: string;
}

interface QuickServicesWidgetProps {
  className?: string;
  compact?: boolean;
}

export function QuickServicesWidget({ className = "", compact = false }: QuickServicesWidgetProps) {
  const [, navigate] = useLocation();
  const [hoveredService, setHoveredService] = useState<string | null>(null);

  const quickServices: QuickService[] = [
    {
      id: "book-ride",
      title: "Book Ride",
      subtitle: "Get a ride now",
      icon: <Car className="w-6 h-6" />,
      route: "/driver-passenger",
      color: "text-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      isPopular: true,
      estimatedTime: "3-5 min",
      badge: "Popular"
    },
    {
      id: "food-delivery",
      title: "Order Food",
      subtitle: "From restaurants",
      icon: <UtensilsCrossed className="w-6 h-6" />,
      route: "/food-delivery",
      color: "text-orange-600",
      bgGradient: "from-orange-50 to-orange-100",
      estimatedTime: "25-35 min"
    },
    {
      id: "grocery-delivery",
      title: "Buy Groceries",
      subtitle: "From supermarkets",
      icon: <ShoppingCart className="w-6 h-6" />,
      route: "/grocery-delivery",
      color: "text-green-600",
      bgGradient: "from-green-50 to-green-100",
      estimatedTime: "45-60 min",
      badge: "New Stores"
    },
    {
      id: "parcel-delivery",
      title: "Send Package",
      subtitle: "Fast delivery",
      icon: <Package className="w-6 h-6" />,
      route: "/parcel-delivery",
      color: "text-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      estimatedTime: "Same day"
    }
  ];

  const recentServices: QuickService[] = [
    {
      id: "city-heatmap",
      title: "City Heat Map",
      subtitle: "View demand zones",
      icon: <TrendingUp className="w-5 h-5" />,
      route: "/city-heat-map",
      color: "text-red-600",
      bgGradient: "from-red-50 to-red-100"
    },
    {
      id: "ai-features",
      title: "AI Assistant", 
      subtitle: "Get help instantly",
      icon: <Zap className="w-5 h-5" />,
      route: "/ai-features",
      color: "text-yellow-600",
      bgGradient: "from-yellow-50 to-yellow-100"
    }
  ];

  const handleServiceClick = (service: QuickService) => {
    navigate(service.route);
  };

  if (compact) {
    return (
      <Card className={`shadow-lg ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Quick Services</h3>
            <Button variant="ghost" size="sm" className="text-orange-600 hover:text-orange-700">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {quickServices.slice(0, 4).map((service) => (
              <Button
                key={service.id}
                variant="outline"
                onClick={() => handleServiceClick(service)}
                className="h-auto p-3 flex flex-col items-center gap-2 hover:shadow-md transition-all"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-r ${service.bgGradient}`}>
                  <div className={service.color}>
                    {service.icon}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium">{service.title}</div>
                  <div className="text-xs text-gray-500">{service.subtitle}</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Main Quick Services */}
      <Card className="shadow-lg border-l-4 border-l-orange-500">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">One-Tap Services</h2>
              <p className="text-gray-600 text-sm">Access your most-used services instantly</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickServices.map((service) => (
              <div
                key={service.id}
                className="relative group cursor-pointer"
                onMouseEnter={() => setHoveredService(service.id)}
                onMouseLeave={() => setHoveredService(null)}
                onClick={() => handleServiceClick(service)}
              >
                <Card className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                  hoveredService === service.id ? 'ring-2 ring-orange-200 shadow-lg' : ''
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${service.bgGradient} transition-transform duration-300 ${
                        hoveredService === service.id ? 'scale-110' : ''
                      }`}>
                        <div className={service.color}>
                          {service.icon}
                        </div>
                      </div>
                      
                      {service.badge && (
                        <Badge 
                          variant={service.isPopular ? "default" : "secondary"} 
                          className="text-xs"
                        >
                          {service.badge}
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-sm text-gray-600">{service.subtitle}</p>
                      
                      {service.estimatedTime && (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {service.estimatedTime}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {service.isPopular && (
                          <>
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-500">Most used</span>
                          </>
                        )}
                      </div>
                      
                      <ArrowRight className={`w-4 h-4 text-gray-400 transition-all duration-300 ${
                        hoveredService === service.id ? 'text-orange-500 translate-x-1' : ''
                      }`} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Secondary Services */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gray-100 rounded-lg">
              <MapPin className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">More Services</h3>
              <p className="text-gray-600 text-sm">Additional features and tools</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentServices.map((service) => (
              <Button
                key={service.id}
                variant="outline"
                onClick={() => handleServiceClick(service)}
                className="h-auto p-4 justify-start hover:shadow-md transition-all group"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-r ${service.bgGradient} mr-3`}>
                  <div className={service.color}>
                    {service.icon}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium group-hover:text-orange-600 transition-colors">
                    {service.title}
                  </div>
                  <div className="text-xs text-gray-500">{service.subtitle}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Quick Action Floating Button Component
export function QuickActionButton() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [, navigate] = useLocation();

  const quickActions = [
    { 
      id: "ride", 
      label: "Ride", 
      icon: <Car className="w-4 h-4" />, 
      route: "/driver-passenger",
      color: "bg-blue-500 hover:bg-blue-600" 
    },
    { 
      id: "food", 
      label: "Food", 
      icon: <UtensilsCrossed className="w-4 h-4" />, 
      route: "/food-delivery",
      color: "bg-orange-500 hover:bg-orange-600" 
    },
    { 
      id: "grocery", 
      label: "Shop", 
      icon: <ShoppingCart className="w-4 h-4" />, 
      route: "/grocery-delivery",
      color: "bg-green-500 hover:bg-green-600" 
    },
    { 
      id: "package", 
      label: "Send", 
      icon: <Package className="w-4 h-4" />, 
      route: "/parcel-delivery",
      color: "bg-purple-500 hover:bg-purple-600" 
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Expanded Actions */}
      {isExpanded && (
        <div className="mb-4 space-y-2">
          {quickActions.map((action, index) => (
            <div
              key={action.id}
              className="flex items-center justify-end animate-in slide-in-from-bottom-2 duration-200"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="bg-black/80 text-white px-3 py-1 rounded-lg text-sm mr-3 whitespace-nowrap">
                {action.label}
              </span>
              <Button
                size="sm"
                onClick={() => {
                  navigate(action.route);
                  setIsExpanded(false);
                }}
                className={`w-12 h-12 rounded-full shadow-lg ${action.color} text-white`}
              >
                {action.icon}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Main Trigger Button */}
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-14 h-14 rounded-full shadow-lg bg-orange-500 hover:bg-orange-600 text-white transition-transform duration-200 ${
          isExpanded ? 'rotate-45' : ''
        }`}
      >
        {isExpanded ? <X className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
      </Button>
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}