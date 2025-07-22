import { useState } from "react";
import { useLocation } from "wouter";

export default function SimpleWelcome() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const handleGetStarted = () => {
    setLoading(true);
    setTimeout(() => {
      setLocation("/auth");
    }, 1000);
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '500px' }}>
        <h1 style={{ 
          fontSize: '4rem', 
          marginBottom: '1rem',
          animation: 'fadeIn 1s ease-in'
        }}>
          🚀 AfriRide
        </h1>
        <p style={{ 
          fontSize: '1.5rem', 
          marginBottom: '2rem',
          opacity: 0.9
        }}>
          Africa's Premier Ride-Hailing & Delivery Platform
        </p>
        
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '2rem',
          borderRadius: '1rem',
          marginBottom: '2rem',
          backdropFilter: 'blur(10px)'
        }}>
          <h2 style={{ marginBottom: '1rem' }}>🌍 Multi-Service Super App</h2>
          <div style={{ textAlign: 'left', fontSize: '1.1rem' }}>
            <p>🚗 Ride Hailing - Safe, affordable rides</p>
            <p>🍕 Food Delivery - Local restaurants</p>
            <p>📦 Parcel Delivery - Quick & reliable</p>
            <p>💳 Local Payments - Cash, M-Pesa, Ozow</p>
            <p>🔒 Safety First - Ladies-only rides</p>
          </div>
        </div>

        <button 
          onClick={handleGetStarted}
          disabled={loading}
          style={{
            background: loading ? '#666' : 'white',
            color: '#f59e0b',
            border: 'none',
            padding: '1rem 2rem',
            fontSize: '1.2rem',
            borderRadius: '0.5rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s ease'
          }}
        >
          {loading ? 'Starting...' : 'Get Started'}
        </button>
      </div>
      
      <div style={{ 
        position: 'absolute',
        bottom: '20px',
        fontSize: '0.9rem',
        opacity: 0.7
      }}>
        Built by Africans, for Africans 🇿🇦
      </div>
    </div>
  );
}