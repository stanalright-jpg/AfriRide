import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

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

console.log('Starting AfriRide app...');

// Immediate render for faster loading
const rootElement = document.getElementById("root");
console.log('Root element:', rootElement);

if (rootElement) {
  // Clear the fallback HTML content first
  rootElement.innerHTML = '';
  
  // Always show the fallback first, then let React take over
  rootElement.innerHTML = `
      <div style="min-height: 100vh; background: linear-gradient(to-br, #10b981, #f59e0b, #ef4444); padding: 1.5rem;">
        <div style="max-width: 1024px; margin: 0 auto;">
          <div style="text-center; margin-bottom: 2rem; color: white;">
            <h1 style="font-size: 2.5rem; font-weight: bold; margin-bottom: 1rem;">AfriRide</h1>
            <p style="font-size: 1.25rem; opacity: 0.9;">Choose Your Service</p>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
            <div onclick="window.location.href='/city-heat-map'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">📊</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">City Heat Map</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">View real-time demand across African cities</p>
            </div>
            <div onclick="window.location.href='/passenger'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">🚗</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">Book a Ride</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">Request rides from trusted drivers</p>
            </div>
            <div onclick="window.location.href='/food-delivery'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #f59e0b; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">🍕</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">Food Delivery</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">Order from local restaurants</p>
            </div>
            <div onclick="window.location.href='/grocery-delivery'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #8b5cf6; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">🛒</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">Grocery Delivery</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">Shop groceries from supermarkets</p>
            </div>
            <div onclick="window.location.href='/parcel-delivery'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">📦</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">Parcel Delivery</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">Send packages across the city</p>
            </div>
            <div onclick="window.location.href='/driver'" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; padding: 1.5rem; text-align: center; cursor: pointer; transition: all 0.3s; color: white;">
              <div style="width: 4rem; height: 4rem; background: #d97706; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">💰</div>
              <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem;">Drive & Earn</h3>
              <p style="font-size: 0.875rem; opacity: 0.8;">Join as a driver and start earning</p>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 3rem; max-width: 24rem; margin-left: auto; margin-right: auto;">
            <div style="text-align: center; color: white;">
              <div style="font-size: 2rem; font-weight: bold;">10+</div>
              <div style="font-size: 0.875rem; opacity: 0.8;">African Cities</div>
            </div>
            <div style="text-align: center; color: white;">
              <div style="font-size: 2rem; font-weight: bold;">50K+</div>
              <div style="font-size: 0.875rem; opacity: 0.8;">Active Users</div>
            </div>
            <div style="text-align: center; color: white;">
              <div style="font-size: 2rem; font-weight: bold;">5%</div>
              <div style="font-size: 0.875rem; opacity: 0.8;">Below Bolt</div>
            </div>
          </div>
        </div>
      </div>
    `;

  // Try to render React app after fallback is shown
  setTimeout(() => {
    try {
      console.log('Creating React root...');
      const root = createRoot(rootElement);
      console.log('Rendering App component...');
      root.render(<App />);
      console.log('App rendered successfully');
    } catch (error) {
      console.error('React render error:', error);
      console.log('Fallback UI remains active');
    }
  }, 100);
  }
} else {
  console.error('Root element not found!');
}


