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

// Add direct DOM content as fallback
document.addEventListener('DOMContentLoaded', () => {
  const rootElement = document.getElementById("root");
  console.log('Root element:', rootElement);

  if (rootElement) {
    try {
      createRoot(rootElement).render(<App />);
      console.log('App rendered successfully');
    } catch (error) {
      console.error('React render error:', error);
      // Fallback to direct HTML
      rootElement.innerHTML = `
        <div style="min-height: 100vh; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); display: flex; align-items: center; justify-content: center; color: white; font-family: Arial, sans-serif;">
          <div style="text-align: center; padding: 2rem;">
            <h1 style="font-size: 3rem; margin-bottom: 1rem;">🚗 AfriRide</h1>
            <p style="font-size: 1.2rem; margin-bottom: 2rem;">Africa's Super App</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; max-width: 800px;">
              <button onclick="window.location.href='/city-heat-map'" style="padding: 1rem; background: rgba(255,255,255,0.2); border: none; border-radius: 10px; color: white; cursor: pointer; font-size: 1.1rem;">🗺️ City Heat Map</button>
              <button onclick="window.location.href='/passenger'" style="padding: 1rem; background: rgba(255,255,255,0.2); border: none; border-radius: 10px; color: white; cursor: pointer; font-size: 1.1rem;">🚗 Book a Ride</button>
              <button onclick="window.location.href='/food-delivery'" style="padding: 1rem; background: rgba(255,255,255,0.2); border: none; border-radius: 10px; color: white; cursor: pointer; font-size: 1.1rem;">🍕 Food Delivery</button>
              <button onclick="window.location.href='/driver'" style="padding: 1rem; background: rgba(255,255,255,0.2); border: none; border-radius: 10px; color: white; cursor: pointer; font-size: 1.1rem;">💰 Drive & Earn</button>
            </div>
          </div>
        </div>
      `;
    }
  } else {
    console.error('Root element not found!');
    // Add to body if root not found
    document.body.innerHTML = `
      <div style="min-height: 100vh; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); display: flex; align-items: center; justify-content: center; color: white; font-family: Arial, sans-serif;">
        <h1>AfriRide - Root element missing</h1>
      </div>
    `;
  }
});


