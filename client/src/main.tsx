import { createRoot } from "react-dom/client";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  try {
    console.log('Creating simple test app...');
    
    // Simple test component first
    const TestComponent = () => (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚗 AfriRide</h1>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Africa's Super App</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', maxWidth: '800px' }}>
            <button 
              onClick={() => window.location.href = '/passenger'}
              style={{
                padding: '1rem 2rem',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '1.1rem',
                backdropFilter: 'blur(10px)'
              }}
            >
              🚗 Book a Ride
            </button>
            <button 
              onClick={() => window.location.href = '/driver'}
              style={{
                padding: '1rem 2rem',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '1.1rem',
                backdropFilter: 'blur(10px)'
              }}
            >
              💰 Drive & Earn
            </button>
            <button 
              onClick={() => window.location.href = '/grocery-delivery'}
              style={{
                padding: '1rem 2rem',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '1.1rem',
                backdropFilter: 'blur(10px)'
              }}
            >
              🛒 Grocery Delivery
            </button>
            <button 
              onClick={() => window.location.href = '/food-delivery'}
              style={{
                padding: '1rem 2rem',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '10px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '1.1rem',
                backdropFilter: 'blur(10px)'
              }}
            >
              🍕 Food Delivery
            </button>
          </div>
        </div>
      </div>
    );

    const root = createRoot(rootElement);
    root.render(<TestComponent />);
    console.log('Test app rendered successfully');
  } catch (error) {
    console.error('Error rendering test app:', error);
    // Fallback simple content
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center;"><h1>AfriRide Loading...</h1><p>Debug: Main.tsx fallback activated</p></div>';
  }
} else {
  console.error('Root element not found!');
}