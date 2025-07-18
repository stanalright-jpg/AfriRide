import { Button } from "@/components/ui/button";
import { Home, ShoppingBag, Wallet, MessageCircle, User } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/simple-context";

export function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  // Don't show navigation on auth pages or welcome page
  if (location === "/" || location === "/auth" || location === "/quick-login") {
    return null;
  }

  // Don't show for admin/superadmin users
  if (user?.userType === "admin" || user?.userType === "superadmin") {
    return null;
  }

  const navItems = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      path: user?.userType === "passenger" ? "/service-selection" : "/driver"
    },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingBag,
      path: "/ride-history"
    },
    {
      id: "wallet",
      label: "Wallet",
      icon: Wallet,
      path: "/payment"
    },
    {
      id: "messages",
      label: "Messages",
      icon: MessageCircle,
      path: "/live-chat"
    },
    {
      id: "profile",
      label: "Profile",
      icon: User,
      path: "/profile"
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-50">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location === item.path || 
            (item.path === "/service-selection" && location.startsWith("/service-selection"));
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center space-y-1 px-3 py-2 h-auto ${
                isActive 
                  ? "text-orange-500" 
                  : "text-gray-500 hover:text-orange-500"
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? "fill-current" : ""}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}