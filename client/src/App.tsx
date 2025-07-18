import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { LanguageProvider } from "@/contexts/language-context";
import { BottomNavigation } from "@/components/bottom-navigation";
import Welcome from "@/pages/welcome";
import Auth from "@/pages/auth";
import QuickLogin from "@/components/quick-login";
import DriverVerification from "@/pages/driver-verification";
import DriverEarnings from "@/pages/driver-earnings";
import PassengerDashboard from "@/pages/passenger-dashboard";
import DriverDashboard from "@/pages/driver-dashboard";
import RideRequest from "@/pages/ride-request";
import ActiveRide from "@/pages/active-ride";
import NotFound from "@/pages/not-found";
import SuperAdminDashboard from "./pages/superadmin-dashboard";
import AdminVerificationQueue from "./pages/admin-verification-queue";
import { DriverTraining } from "./pages/driver-training";
import { LiveChat } from "./pages/live-chat";
import PaymentSelection from "./pages/payment-selection";
import RideHistory from "./pages/ride-history";
import Profile from "./pages/profile";
import ServiceSelection from "./pages/service-selection";
import FoodDelivery from "./pages/food-delivery";
import ParcelDelivery from "./pages/parcel-delivery";
import LargeDelivery from "./pages/large-delivery";
import FemaleOnlyRide from "./pages/female-only-ride";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/auth" component={Auth} />
      <Route path="/quick-login" component={QuickLogin} />
      <Route path="/driver-verification" component={DriverVerification} />
      <Route path="/driver-earnings" component={DriverEarnings} />
      <Route path="/passenger" component={PassengerDashboard} />
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/service-selection" component={ServiceSelection} />
      <Route path="/ride-request" component={RideRequest} />
      <Route path="/food-delivery" component={FoodDelivery} />
      <Route path="/parcel-delivery" component={ParcelDelivery} />
      <Route path="/large-delivery" component={LargeDelivery} />
      <Route path="/female-only-ride" component={FemaleOnlyRide} />
      <Route path="/active-ride" component={ActiveRide} />
      <Route path="/superadmin" component={SuperAdminDashboard} />
      <Route path="/admin/verification-queue" component={AdminVerificationQueue} />
      <Route path="/driver-training" component={DriverTraining} />
      <Route path="/live-chat" component={LiveChat} />
      <Route path="/payment" component={PaymentSelection} />
      <Route path="/ride-history" component={RideHistory} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <div>
              <Toaster />
              <Router />
              <BottomNavigation />
            </div>
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
