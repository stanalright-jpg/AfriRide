import { createRoot } from "react-dom/client";
import "./index.css";
import React from "react";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  console.log('Root element found, creating React app...');
  
  // Simple test component to verify React is working
  const AfriRideApp = () => {
    console.log('AfriRideApp rendering...');
    
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <div>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
            🚗 AfriRide
          </div>
          <div style={{ fontSize: '1.5rem', marginBottom: '2rem', opacity: 0.9 }}>
            Africa's Ultimate Super App
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', maxWidth: '1000px' }}>
            {[
              { title: '🚗 Book a Ride', desc: 'Request rides from drivers', path: '/passenger' },
              { title: '🍕 Food Delivery', desc: 'Order from restaurants', path: '/food-delivery' },
              { title: '🛒 Grocery Delivery', desc: 'Shop groceries', path: '/grocery-delivery' },
              { title: '📦 Parcel Delivery', desc: 'Send packages', path: '/parcel-delivery' },
              { title: '💰 Drive & Earn', desc: 'Join as a driver', path: '/driver' },
              { title: '📊 City Heat Map', desc: 'View real-time demand', path: '/city-heat-map' }
            ].map((service, index) => (
              <button
                key={index}
                onClick={() => {
                  console.log('Navigating to:', service.path);
                  window.location.href = service.path;
                }}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '15px',
                  padding: '1.5rem',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  textAlign: 'left',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => {
                  const target = e.currentTarget as HTMLElement;
                  target.style.background = 'rgba(255,255,255,0.2)';
                  target.style.transform = 'translateY(-2px) scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  const target = e.currentTarget as HTMLElement;
                  target.style.background = 'rgba(255,255,255,0.1)';
                  target.style.transform = 'translateY(0) scale(1)';
                }}
              >
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {service.title}
                </div>
                <div style={{ opacity: 0.8, fontSize: '0.95rem' }}>
                  {service.desc}
                </div>
              </button>
            ))}
          </div>
          
          <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => window.location.href = '/auth'}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '25px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                backdropFilter: 'blur(10px)'
              }}
            >
              Sign In / Register
            </button>
            <button 
              onClick={() => window.location.href = '/live-chat'}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.4)',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '25px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              Help & Support
            </button>
          </div>
        </div>
      </div>
    );
  };

  try {
    const root = createRoot(rootElement);
    root.render(<AfriRideApp />);
    console.log('✅ AfriRide app rendered successfully!');
  } catch (error) {
    console.error('❌ Failed to render app:', error);
    rootElement.innerHTML = `
      <div style="
        padding: 20px; 
        background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); 
        min-height: 100vh; 
        color: white; 
        text-align: center;
        font-family: system-ui;
      ">
        <h1 style="font-size: 3rem; margin-bottom: 1rem;">🚗 AfriRide</h1>
        <p style="font-size: 1.2rem;">App Loading Error - Please refresh</p>
        <div style="margin-top: 2rem;">
          <a href="/passenger" style="color: white; text-decoration: underline; margin: 0 1rem;">📱 Passenger</a>
          <a href="/driver" style="color: white; text-decoration: underline; margin: 0 1rem;">🚗 Driver</a>
          <a href="/food-delivery" style="color: white; text-decoration: underline; margin: 0 1rem;">🍕 Food</a>
        </div>
      </div>
    `;
  }
} else {
  console.error('❌ Root element not found!');
}