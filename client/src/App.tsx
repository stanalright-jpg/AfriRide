import { Route, Switch } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/auth-context";
import { LanguageProvider } from "@/contexts/language-context";
import { CountryProvider } from "@/components/country-selector";

// Pages
import Welcome from "@/pages/welcome";
import Auth from "@/pages/auth";
import PassengerDashboard from "@/pages/passenger-dashboard";
import DriverDashboard from "@/pages/driver-dashboard";
import RideRequest from "@/pages/ride-request";
import ActiveRide from "@/pages/active-ride";
import RideHistory from "@/pages/ride-history";
import Profile from "@/pages/profile";
import PaymentSelectionComponent from "@/pages/payment-selection";
import FoodDelivery from "@/pages/food-delivery";
import GroceryDeliveryPage from "@/pages/GroceryDeliveryPage";
import GroceryStorePage from "@/pages/GroceryStorePage";
import ParcelDelivery from "@/pages/parcel-delivery";
import ScholarRides from "@/pages/scholar-rides";
import SubscriptionPackages from "@/pages/subscription-packages";
import LoyaltyProgram from "@/pages/loyalty-program";
import DriverEarnings from "@/pages/driver-earnings";
import DriverVerification from "@/pages/driver-verification";
import FleetDashboard from "@/pages/fleet-dashboard";
import AdminPanel from "@/pages/admin-panel";
import SuperAdminDashboard from "@/pages/superadmin-dashboard";
import { LiveChat } from "@/pages/live-chat";
import CityHeatMap from "@/pages/city-heat-map";
import CityHeatMapNew from "@/pages/city-heat-map-new";
import AIFeaturesPage from "@/pages/AIFeaturesPage";
import RideRequests from "@/pages/ride-requests";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CountryProvider>
        <LanguageProvider>
          <AuthProvider>
            <div className="min-h-screen bg-background">
              <Switch>
                {/* Welcome & Auth */}
                <Route path="/" component={Welcome} />
                <Route path="/auth" component={Auth} />
                
                {/* Core Ride Services */}
                <Route path="/passenger" component={PassengerDashboard} />
                <Route path="/driver" component={DriverDashboard} />
                <Route path="/ride-request" component={RideRequest} />
                <Route path="/active-ride" component={ActiveRide} />
                <Route path="/ride-history" component={RideHistory} />
                <Route path="/ride-requests" component={RideRequests} />
                
                {/* Super App Services */}
                <Route path="/food-delivery" component={FoodDelivery} />
                <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
                <Route path="/grocery-store/:storeId" component={GroceryStorePage} />
                <Route path="/parcel-delivery" component={ParcelDelivery} />
                <Route path="/scholar-rides" component={ScholarRides} />
                
                {/* Premium Features */}
                <Route path="/subscription-packages" component={SubscriptionPackages} />
                <Route path="/loyalty-program" component={LoyaltyProgram} />
                <Route path="/ai-features" component={AIFeaturesPage} />
                <Route path="/live-chat" component={LiveChat} />
                
                {/* User Management */}
                <Route path="/profile" component={Profile} />
                <Route path="/payment">
                  {() => <PaymentSelectionComponent rideId="" fareAmount={0} onPaymentSelected={() => {}} />}
                </Route>
                
                {/* Driver Features */}
                <Route path="/driver-earnings" component={DriverEarnings} />
                <Route path="/driver-verification" component={DriverVerification} />
                
                {/* Fleet & Admin */}
                <Route path="/fleet" component={FleetDashboard} />
                <Route path="/admin" component={AdminPanel} />
                <Route path="/superadmin" component={SuperAdminDashboard} />
                
                {/* Analytics & Insights */}
                <Route path="/city-heat-map" component={CityHeatMap} />
                <Route path="/heat-map" component={CityHeatMapNew} />
                
                {/* 404 */}
                <Route component={NotFound} />
              </Switch>
              
              <Toaster />
            </div>
          </AuthProvider>
        </LanguageProvider>
      </CountryProvider>
    </QueryClientProvider>
  );
}