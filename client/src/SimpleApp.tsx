import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";

// Import key pages
import PassengerDashboard from "./pages/passenger-dashboard";
import FoodDeliveryPage from "./pages/FoodDeliveryPage";
import GroceryDeliveryPage from "./pages/GroceryDeliveryPage";
import ParcelDelivery from "./pages/parcel-delivery";
import DriverDashboard from "./pages/driver-dashboard";
import CityHeatMap from "./pages/city-heat-map";
import Auth from "./pages/auth";
import ActiveRide from "./pages/active-ride";
import { LiveChat } from "./pages/live-chat";
import { AuthProvider } from "./contexts/auth-context";
import { LanguageProvider } from "./contexts/language-context";
import { CountryProvider } from "./components/country-selector";
import { Toaster } from "./components/ui/toaster";

function HomePage() {
  const [, navigate] = useLocation();
  
  const handleNavigation = (path: string) => {
    console.log('Navigating to:', path);
    navigate(path);
  };

  const services = [
    { 
      id: 'passenger', 
      title: 'Book a Ride', 
      emoji: '🚗', 
      desc: 'Request rides from drivers', 
      color: '#10b981',
      path: '/passenger'
    },
    { 
      id: 'food-delivery', 
      title: 'Food Delivery', 
      emoji: '🍕', 
      desc: 'Order from restaurants', 
      color: '#f59e0b',
      path: '/food-delivery'
    },
    { 
      id: 'grocery-delivery', 
      title: 'Grocery Delivery', 
      emoji: '🛒', 
      desc: 'Shop groceries', 
      color: '#8b5cf6',
      path: '/grocery-delivery'
    },
    { 
      id: 'parcel-delivery', 
      title: 'Parcel Delivery', 
      emoji: '📦', 
      desc: 'Send packages', 
      color: '#ef4444',
      path: '/parcel-delivery'
    },
    { 
      id: 'driver', 
      title: 'Drive & Earn', 
      emoji: '💰', 
      desc: 'Join as a driver', 
      color: '#d97706',
      path: '/driver'
    },
    { 
      id: 'city-heat-map', 
      title: 'City Heat Map', 
      emoji: '📊', 
      desc: 'View real-time demand', 
      color: '#3b82f6',
      path: '/city-heat-map'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '2rem 1rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              border: '3px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.1)'
            }}>
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem'
              }}>
                🚗
              </div>
            </div>
            
            <div>
              <h1 style={{
                fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
                fontWeight: '900',
                margin: '0',
                color: 'white',
                textShadow: '0 4px 12px rgba(0,0,0,0.4)',
                letterSpacing: '-0.02em'
              }}>
                AfriRide
              </h1>
              <div style={{
                fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
                color: 'rgba(255,255,255,0.9)',
                fontWeight: '600',
                textShadow: '0 2px 4px rgba(0,0,0,0.3)'
              }}>
                Africa's Ultimate Super App
              </div>
            </div>
          </div>
        </div>

        {/* Services Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
          gap: '2rem',
          marginBottom: '3rem'
        }}>
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => handleNavigation(service.path)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '20px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                color: 'white',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
              }}
              onMouseEnter={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.background = 'rgba(255,255,255,0.2)';
                target.style.transform = 'translateY(-4px) scale(1.02)';
              }}
              onMouseLeave={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.background = 'rgba(255,255,255,0.1)';
                target.style.transform = 'translateY(0) scale(1)';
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
                margin: '0 auto 1.5rem',
                fontSize: '1.8rem',
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
              }}>
                {service.emoji}
              </div>
              <h3 style={{ 
                fontSize: '1.3rem', 
                fontWeight: '700', 
                marginBottom: '0.75rem',
                textShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}>
                {service.title}
              </h3>
              <p style={{ 
                fontSize: '1rem', 
                opacity: 0.85, 
                margin: '0',
                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}>
                {service.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Stats */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
          gap: '1.5rem', 
          maxWidth: '600px', 
          margin: '0 auto'
        }}>
          {[
            { stat: '15+', desc: 'African Cities' },
            { stat: '100K+', desc: 'Active Users' },
            { stat: '24/7', desc: 'Support' },
            { stat: '5%', desc: 'Below Market' }
          ].map((item, index) => (
            <div key={index} style={{ textAlign: 'center', color: 'white' }}>
              <div style={{ 
                fontSize: '2rem', 
                fontWeight: '900',
                textShadow: '0 2px 4px rgba(0,0,0,0.3)'
              }}>
                {item.stat}
              </div>
              <div style={{ 
                fontSize: '0.9rem', 
                opacity: 0.8,
                textShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Access */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: '3rem',
          opacity: 0.8 
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '2rem',
            flexWrap: 'wrap',
            color: 'white'
          }}>
            <button 
              onClick={() => handleNavigation('/auth')}
              style={{ 
                background: 'rgba(255,255,255,0.2)', 
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '25px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(10px)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              }}
            >
              Sign In / Register
            </button>
            <button 
              onClick={() => handleNavigation('/live-chat')}
              style={{ 
                background: 'transparent', 
                border: '1px solid rgba(255,255,255,0.4)',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '25px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              Help & Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SimpleApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <CountryProvider>
        <LanguageProvider>
          <AuthProvider>
            <Switch>
              <Route path="/" component={HomePage} />
              <Route path="/passenger" component={PassengerDashboard} />
              <Route path="/food-delivery" component={FoodDeliveryPage} />
              <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
              <Route path="/parcel-delivery" component={ParcelDelivery} />
              <Route path="/driver" component={DriverDashboard} />
              <Route path="/city-heat-map" component={CityHeatMap} />
              <Route path="/auth" component={Auth} />
              <Route path="/active-ride" component={ActiveRide} />
              <Route path="/live-chat" component={LiveChat} />
              <Route component={() => <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><div>Page not found - <button onClick={() => window.location.href = '/'} style={{ color: 'white', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>Go Home</button></div></div>} />
            </Switch>
            <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </CountryProvider>
    </QueryClientProvider>
  );
}