import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { LanguageProvider } from "@/contexts/language-context";
import { CountryProvider } from "@/components/country-selector";
import ServiceSelector from "@/components/service-selector";
import SimpleServiceSelector from "@/components/simple-service-selector";
import PersonalizedServiceRecommender from "@/components/personalized-service-recommender";
import BrandedServiceSelector from "@/components/branded-service-selector";
import WorkingServiceSelector from "@/components/working-service-selector";
import LocationServiceRecommender from "@/components/location-service-recommender";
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
// import SuperAdminDashboard from "./pages/superadmin-dashboard"; // Temporarily disabled

import { LiveChat } from "./pages/live-chat";
import PaymentSelection from "./pages/payment-selection";
import RideHistory from "./pages/ride-history";
import Profile from "./pages/profile";
import ScholarRides from "./pages/scholar-rides";
import SubscriptionPackages from "./pages/subscription-packages";
import FoodDelivery from "./pages/food-delivery";
import ParcelDelivery from "./pages/parcel-delivery";
import GroceryDeliveryPage from "./pages/GroceryDeliveryPage";
import GroceryStorePage from "./pages/GroceryStorePage";
import AIFeaturesPage from "./pages/AIFeaturesPage";
import CityHeatMap from "./pages/city-heat-map-new";
import { ContextualHelp, HELP_STEPS, useContextualHelp } from "@/components/contextual-help";
import { OnboardingTour, useOnboardingTour } from "@/components/onboarding-tour";
import { QuickServicesWidget, QuickActionButton } from "@/components/quick-services-widget";

// Working AfriRide main page component  
function TestApp() {
  const { hasSeenTour, isTourOpen, startTour, closeTour, completeTour } = useOnboardingTour();
  
  const services = [
    { id: 'passenger', title: 'Book Ride', emoji: '🚗', desc: 'Get a ride', color: '#10b981' },
    { id: 'food-delivery', title: 'Order Food', emoji: '🍕', desc: 'From restaurants', color: '#f59e0b' },
    { id: 'grocery-delivery', title: 'Buy Groceries', emoji: '🛒', desc: 'Shop online', color: '#8b5cf6' },
    { id: 'driver', title: 'Drive & Earn', emoji: '💰', desc: 'Make money', color: '#d97706' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '1.5rem'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Simple Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            margin: '0 0 0.5rem 0', 
            fontWeight: '600',
            color: 'white',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)'
          }}>
            AfriRide
          </h1>
          <p style={{ 
            fontSize: '1rem', 
            margin: 0,
            color: 'white',
            opacity: 0.9
          }}>
            Your ride, food, and delivery app
          </p>
        </div>



        {/* Services Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '1rem',
          marginBottom: '2rem',
          maxWidth: '800px',
          margin: '0 auto 2rem'
        }}>
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => {
                if (service.id === 'passenger') {
                  window.location.href = '/passenger';
                } else if (service.id === 'driver') {
                  window.location.href = '/driver';
                } else {
                  window.location.href = `/${service.id}`;
                }
              }}
              style={{
                background: 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: '8px',
                padding: '1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                color: '#333',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{
                width: '4rem',
                height: '4rem',
                background: service.color,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem',
                fontSize: '1.5rem'
              }}>
                {service.emoji}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                {service.title}
              </h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                {service.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Simple Footer */}
        <div style={{ 
          textAlign: 'center',
          color: 'white',
          opacity: 0.8,
          fontSize: '0.9rem',
          marginTop: '1rem'
        }}>
          Trusted by thousands across Africa
        </div>
      </div>
    </div>
  );
}

function Router() {
  console.log('Router loading...');
  return (
    <Switch>
      <Route path="/" component={TestApp} />
      <Route path="/services" component={SimpleServiceSelector} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/simple-welcome" component={SimpleWelcome} />
      <Route path="/auth" component={Auth} />
      <Route path="/quick-login" component={QuickLogin} />
      <Route path="/driver-verification" component={DriverVerification} />
      <Route path="/driver-earnings" component={DriverEarnings} />
      <Route path="/passenger" component={PassengerDashboard} />
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/ride-request" component={RideRequest} />
      <Route path="/active-ride" component={ActiveRide} />
      <Route path="/superadmin" component={() => <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><div>SuperAdmin Dashboard Temporarily Disabled</div></div>} />

      <Route path="/live-chat" component={LiveChat} />
      <Route path="/payment" component={() => <div>Payment page under maintenance</div>} />
      <Route path="/ride-history" component={RideHistory} />
      <Route path="/profile" component={Profile} />
      <Route path="/scholar-rides" component={ScholarRides} />
      <Route path="/subscription-packages" component={SubscriptionPackages} />
      <Route path="/food-delivery" component={FoodDelivery} />
      <Route path="/parcel-delivery" component={ParcelDelivery} />
      <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
      <Route path="/grocery-store/:id" component={GroceryStorePage} />
      <Route path="/ai-features" component={AIFeaturesPage} />
      <Route path="/city-heat-map" component={CityHeatMap} />
      <Route path="/services" component={WorkingServiceSelector} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { hasSeenTour, isTourOpen, startTour, closeTour, completeTour } = useOnboardingTour();
  
  return (
    <div>
      <Router />
      <Toaster />
      <OnboardingTour 
        isOpen={isTourOpen} 
        onClose={closeTour} 
        onComplete={completeTour} 
      />
    </div>
  );
}

function App() {
  console.log('App rendering...');
  try {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <CountryProvider>
            <LanguageProvider>
              <AuthProvider>
                <AppContent />
              </AuthProvider>
            </LanguageProvider>
          </CountryProvider>
        </TooltipProvider>
      </QueryClientProvider>
    );
  } catch (error) {
    console.error('App error:', error);
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚗 AfriRide</h1>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Loading Error - Using Fallback</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', maxWidth: '800px' }}>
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
          </div>
        </div>
      </div>
    );
  }
}

export default App;
