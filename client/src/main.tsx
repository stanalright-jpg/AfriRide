import { createRoot } from "react-dom/client";
import "./index.css";

// Import the logo
import logoImage from './assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png';
import afriRideLogo from './assets/AfriRide Logo with Vibrant Greens and Oranges_1752774496059.png';

// Minimal working component with original graphics
function MinimalApp() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif',
      padding: '20px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%), 
                         radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)`,
        opacity: 0.3
      }}></div>
      
      {/* Logo and Title */}
      <div style={{ position: 'relative', zIndex: 10, marginBottom: '2rem' }}>
        <div style={{ 
          width: '192px', 
          height: '192px', 
          margin: '0 auto 1.5rem',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(20px)',
            animation: 'pulse 2s infinite'
          }}></div>
          <img 
            src={afriRideLogo}
            alt="AfriRide Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 25px 25px rgba(0, 0, 0, 0.15))',
              position: 'relative',
              zIndex: 10,
              animation: 'bounce 3s infinite'
            }}
            onError={(e) => {
              // Fallback to the other logo if this one fails
              e.target.src = logoImage;
            }}
          />
        </div>
        <h1 style={{ 
          fontSize: '3.75rem', 
          fontWeight: 'bold',
          marginBottom: '0.75rem',
          letterSpacing: '0.05em'
        }}>
          AfriRide
        </h1>
        <p style={{ 
          fontSize: '1.25rem', 
          fontWeight: '500',
          opacity: 0.9,
          marginBottom: '3rem'
        }}>
          Where Africa Rides Forward
        </p>
      </div>
      
      {/* Welcome Content */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        padding: '2rem',
        borderRadius: '1rem',
        marginBottom: '2rem',
        backdropFilter: 'blur(10px)',
        maxWidth: '500px',
        position: 'relative',
        zIndex: 10
      }}>
        <h2 style={{ 
          fontSize: '1.5rem',
          fontWeight: '600',
          marginBottom: '1.5rem'
        }}>
          🌍 Africa's First Multi-Service Super App
        </h2>
        <div style={{ 
          textAlign: 'left', 
          fontSize: '1.1rem',
          lineHeight: '1.8'
        }}>
          <p style={{ margin: '0.5rem 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '0.5rem' }}>🚗</span>
            <strong>Ride Hailing</strong> - Safe, affordable rides
          </p>
          <p style={{ margin: '0.5rem 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '0.5rem' }}>🍕</span>
            <strong>Food Delivery</strong> - Local restaurants
          </p>
          <p style={{ margin: '0.5rem 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '0.5rem' }}>📦</span>
            <strong>Parcel Delivery</strong> - Quick & reliable
          </p>
          <p style={{ margin: '0.5rem 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '0.5rem' }}>💳</span>
            <strong>Local Payments</strong> - Cash, M-Pesa, Ozow
          </p>
          <p style={{ margin: '0.5rem 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '0.5rem' }}>🔒</span>
            <strong>Safety First</strong> - Ladies-only rides
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem',
        marginBottom: '2rem',
        position: 'relative',
        zIndex: 10
      }}>
        <button 
          onClick={() => window.location.href = '/auth'}
          style={{
            background: 'white',
            color: '#f59e0b',
            border: 'none',
            padding: '1rem 2rem',
            fontSize: '1.2rem',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'transform 0.2s ease',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
          onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
        >
          Get Started
        </button>
        
        <button 
          onClick={() => window.location.href = '/welcome'}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            border: '2px solid white',
            padding: '1rem 2rem',
            fontSize: '1.2rem',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.2s ease',
            backdropFilter: 'blur(10px)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'white';
            e.target.style.color = '#f59e0b';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.2)';
            e.target.style.color = 'white';
          }}
        >
          Full Experience
        </button>
      </div>
      
      {/* Footer */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        fontSize: '0.9rem',
        opacity: 0.7,
        zIndex: 10
      }}>
        Built by Africans, for Africans 🇿🇦 | Live on afriride.online
      </div>
      
      {/* Add CSS animations */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

console.log('Starting AfriRide minimal app...');
const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<MinimalApp />);
  console.log('Minimal app rendered successfully');
} else {
  console.error('Root element not found!');
  // Fallback: inject directly into body
  document.body.innerHTML = `
    <div style="
      min-height: 100vh;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: Arial, sans-serif;
      padding: 20px;
      text-align: center;
    ">
      <h1 style="font-size: 4rem; margin-bottom: 1rem;">🚀 AfriRide</h1>
      <p style="font-size: 1.5rem; margin-bottom: 2rem; opacity: 0.9;">
        Africa's Premier Multi-Service Super App
      </p>
      <div style="
        background: rgba(255, 255, 255, 0.1);
        padding: 2rem;
        border-radius: 1rem;
        margin-bottom: 2rem;
        max-width: 500px;
      ">
        <h2 style="margin-bottom: 1rem;">🌍 Live & Operational</h2>
        <div style="text-align: left; font-size: 1.1rem;">
          <p>🚗 Ride Hailing - Safe, affordable rides</p>
          <p>🍕 Food Delivery - Local restaurants</p>
          <p>📦 Parcel Delivery - Quick & reliable</p>
          <p>💳 Local Payments - Cash, M-Pesa, Ozow</p>
          <p>🔒 Safety First - Ladies-only rides</p>
        </div>
      </div>
      <div style="position: absolute; bottom: 20px; font-size: 0.9rem; opacity: 0.7;">
        Built by Africans, for Africans 🇿🇦 | afriride.online
      </div>
    </div>
  `;
}
