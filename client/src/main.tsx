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

// Wait for DOM to be ready, then clear fallback and render React
document.addEventListener('DOMContentLoaded', () => {
  const rootElement = document.getElementById("root");
  console.log('Root element:', rootElement);

  if (rootElement) {
    // Clear the fallback HTML content first
    rootElement.innerHTML = '';
    
    try {
      const root = createRoot(rootElement);
      root.render(<App />);
      console.log('App rendered successfully');
    } catch (error) {
      console.error('React render error:', error);
      // Show a simple error fallback
      rootElement.innerHTML = `
        <div style="min-height: 100vh; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); display: flex; align-items: center; justify-content: center; color: white; font-family: Arial, sans-serif; padding: 1rem;">
          <div style="text-align: center;">
            <h1>AfriRide</h1>
            <p>Loading React App...</p>
            <button onclick="window.location.href='/city-heat-map'" style="padding: 1rem; background: rgba(255,255,255,0.2); border: none; border-radius: 10px; color: white; cursor: pointer; margin: 1rem;">City Heat Map</button>
          </div>
        </div>
      `;
    }
  } else {
    console.error('Root element not found!');
  }
});


