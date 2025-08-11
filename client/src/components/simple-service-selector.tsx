import React from 'react';
import { useLocation } from "wouter";
// Use the logo from public directory for reliable loading

// Simple, reliable service selector without complex dependencies
export default function SimpleServiceSelector() {
  const [, navigate] = useLocation();
  const services = [
    { id: 'city-heat-map', title: 'City Heat Map', emoji: '📊', desc: 'View real-time demand' },
    { id: 'passenger', title: 'Book a Ride', emoji: '🚗', desc: 'Request rides from drivers' },
    { id: 'food-delivery', title: 'Food Delivery', emoji: '🍕', desc: 'Order from restaurants' },
    { id: 'grocery-delivery', title: 'Grocery Delivery', emoji: '🛒', desc: 'Shop from supermarkets' },
    { id: 'parcel-delivery', title: 'Parcel Delivery', emoji: '📦', desc: 'Send packages' },
    { id: 'driver', title: 'Drive & Earn', emoji: '💰', desc: 'Join as a driver' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '1.5rem'
    }}>
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Header with Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <img 
              src="/logo.png" 
              alt="AfriRide Logo" 
              style={{
                width: '80px',
                height: '80px',
                marginRight: '1rem',
                filter: 'brightness(1.1) contrast(1.1)',
                borderRadius: '8px'
              }}
            />
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              margin: 0,
              background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              AfriRide
            </h1>
          </div>
          <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '0.5rem' }}>Africa's Super App</p>
          <p style={{ fontSize: '1rem', opacity: 0.8 }}>Choose Your Service</p>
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
              onClick={() => navigate(`/${service.id}`)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '12px',
                padding: '1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                color: 'white'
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
                background: 'rgba(255,255,255,0.2)',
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
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>{service.desc}</p>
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
            <div style={{ fontSize: '0.875rem', color: 'white', fontWeight: '600', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>Below Market</div>
          </div>
        </div>
      </div>
    </div>
  );
}