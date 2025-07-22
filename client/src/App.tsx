import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { LanguageProvider } from "@/contexts/language-context";
import { CountryProvider } from "@/components/country-selector";
import ServiceSelector from "@/components/service-selector";
import Welcome from "@/pages/welcome";
import SimpleWelcome from "@/pages/simple-welcome";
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
import { DriverTraining } from "./pages/driver-training";
import { LiveChat } from "./pages/live-chat";
import PaymentSelection from "./pages/payment-selection";
import RideHistory from "./pages/ride-history";
import Profile from "./pages/profile";
import ScholarRides from "./pages/scholar-rides";
import SubscriptionPackages from "./pages/subscription-packages";
import FoodDelivery from "./pages/food-delivery";
import ParcelDelivery from "./pages/parcel-delivery";
import GroceryDeliveryPage from "./pages/GroceryDeliveryPage";
import AIFeaturesPage from "./pages/AIFeaturesPage";
import CityHeatMap from "./pages/city-heat-map";

// Simple test component to verify rendering
function TestApp() {
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f59e0b', 
      color: 'white', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>🚀 AfriRide Test</h1>
      <p>App is loading successfully!</p>
      <p>Current time: {new Date().toLocaleString()}</p>
      <button onClick={() => window.location.href = '/auth'}>Go to Auth</button>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={ServiceSelector} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/simple" component={SimpleWelcome} />
      <Route path="/auth" component={Auth} />
      <Route path="/quick-login" component={QuickLogin} />
      <Route path="/driver-verification" component={DriverVerification} />
      <Route path="/driver-earnings" component={DriverEarnings} />
      <Route path="/passenger" component={PassengerDashboard} />
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/ride-request" component={RideRequest} />
      <Route path="/active-ride" component={ActiveRide} />
      <Route path="/superadmin" component={SuperAdminDashboard} />
      <Route path="/driver-training" component={DriverTraining} />
      <Route path="/live-chat" component={LiveChat} />
      <Route path="/payment" component={PaymentSelection} />
      <Route path="/ride-history" component={RideHistory} />
      <Route path="/profile" component={Profile} />
      <Route path="/scholar-rides" component={ScholarRides} />
      <Route path="/subscription-packages" component={SubscriptionPackages} />
      <Route path="/food-delivery" component={FoodDelivery} />
      <Route path="/parcel-delivery" component={ParcelDelivery} />
      <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
      <Route path="/ai-features" component={AIFeaturesPage} />
      <Route path="/city-heat-map" component={CityHeatMap} />
      <Route path="/test" component={TestApp} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚗 AfriRide</h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Africa's Super App</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', maxWidth: '800px' }}>
          <button 
            onClick={() => window.location.href = '/passenger'}
            style={{
              padding: '1rem',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1.1rem'
            }}
          >
            🚗 Book a Ride
          </button>
          <button 
            onClick={() => window.location.href = '/city-heat-map'}
            style={{
              padding: '1rem',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1.1rem'
            }}
          >
            🗺️ City Heat Map
          </button>
          <button 
            onClick={() => window.location.href = '/food-delivery'}
            style={{
              padding: '1rem',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1.1rem'
            }}
          >
            🍕 Food Delivery
          </button>
          <button 
            onClick={() => window.location.href = '/driver'}
            style={{
              padding: '1rem',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1.1rem'
            }}
          >
            💰 Drive & Earn
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
