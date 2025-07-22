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
import { ContextualHelp, HELP_STEPS, useContextualHelp } from "@/components/contextual-help";

// Working AfriRide main page component
function TestApp() {
  const services = [
    { id: 'city-heat-map', title: 'City Heat Map', emoji: '📊', desc: 'View real-time demand', color: '#3b82f6' },
    { id: 'passenger', title: 'Book a Ride', emoji: '🚗', desc: 'Request rides from drivers', color: '#10b981' },
    { id: 'food-delivery', title: 'Food Delivery', emoji: '🍕', desc: 'Order from restaurants', color: '#f59e0b' },
    { id: 'grocery-delivery', title: 'Grocery Delivery', emoji: '🛒', desc: 'Shop groceries', color: '#8b5cf6' },
    { id: 'parcel-delivery', title: 'Parcel Delivery', emoji: '📦', desc: 'Send packages', color: '#ef4444' },
    { id: 'driver', title: 'Drive & Earn', emoji: '💰', desc: 'Join as a driver', color: '#d97706' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to-br, #10b981, #f59e0b, #ef4444)',
      padding: '1.5rem'
    }}>
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Header with Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <div style={{
              width: '80px',
              height: '80px',
              marginRight: '1rem',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              border: '2px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.1)'
            }}>
              <img 
                src="/logo.png"
                alt="AfriRide Logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  const target = e.target;
                  target.style.display = 'none';
                  target.parentNode.innerHTML = `
                    <div style="width: 100%; height: 100%; background: rgba(16, 185, 129, 0.8); display: flex; align-items: center; justify-content: center;">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                    </div>
                  `;
                }}
              />
            </div>
            <h1 style={{ 
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              fontWeight: '800',
              margin: 0,
              background: 'linear-gradient(45deg, #ffffff, #f0fdf4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: '0 4px 8px rgba(0,0,0,0.3)',
              letterSpacing: '-0.02em'
            }}>
              AfriRide
            </h1>
          </div>
          <div style={{ 
            fontSize: 'clamp(1rem, 3vw, 1.25rem)', 
            opacity: 0.95,
            fontWeight: '500',
            marginTop: '0.5rem',
            marginBottom: '1rem'
          }}>
            Africa's Super App
          </div>
          <div style={{ 
            fontSize: 'clamp(0.9rem, 2.5vw, 1rem)', 
            opacity: 0.9,
            padding: '0.5rem 1rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '20px',
            display: 'inline-block',
            backdropFilter: 'blur(10px)'
          }}>
            Choose Your Service
          </div>
        </div>

        {/* Services Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => window.location.href = `/${service.id}`}
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '12px',
                padding: '1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                color: 'white',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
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

        {/* Stats */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '1rem', 
          maxWidth: '24rem', 
          margin: '0 auto'
        }}>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>10+</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>African Cities</div>
          </div>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>50K+</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Active Users</div>
          </div>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>5%</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Below Bolt</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Router() {
  console.log('Router loading...');
  return (
    <Switch>
      <Route path="/" component={LocationServiceRecommender} />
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

function AppContent() {
  const { isHelpActive } = useContextualHelp();
  
  return (
    <div className="min-h-screen">
      <Router />
      <Toaster />
      {isHelpActive && <ContextualHelp steps={HELP_STEPS} />}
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
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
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
