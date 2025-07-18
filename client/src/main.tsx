import { createRoot } from "react-dom/client";
import "./index.css";

// Minimal working component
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
      textAlign: 'center'
    }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>
        🚀 AfriRide
      </h1>
      <p style={{ fontSize: '1.5rem', marginBottom: '2rem', opacity: 0.9 }}>
        Africa's Premier Multi-Service Super App
      </p>
      
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        padding: '2rem',
        borderRadius: '1rem',
        marginBottom: '2rem',
        backdropFilter: 'blur(10px)',
        maxWidth: '500px'
      }}>
        <h2 style={{ marginBottom: '1rem' }}>🌍 Live on afriride.online</h2>
        <div style={{ textAlign: 'left', fontSize: '1.1rem' }}>
          <p>🚗 Ride Hailing - Safe, affordable rides</p>
          <p>🍕 Food Delivery - Local restaurants</p>
          <p>📦 Parcel Delivery - Quick & reliable</p>
          <p>💳 Local Payments - Cash, M-Pesa, Ozow</p>
          <p>🔒 Safety First - Ladies-only rides</p>
        </div>
      </div>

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
          marginBottom: '1rem'
        }}
      >
        Get Started
      </button>
      
      <div style={{
        position: 'absolute',
        bottom: '20px',
        fontSize: '0.9rem',
        opacity: 0.7
      }}>
        Built by Africans, for Africans 🇿🇦 | Ready for Launch
      </div>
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
