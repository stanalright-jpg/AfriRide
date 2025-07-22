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

const rootElement = document.getElementById("root");
console.log('Root element:', rootElement);

if (rootElement) {
  // Display loading state with branding immediately
  rootElement.innerHTML = `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); display: flex; align-items: center; justify-content: center; color: white; font-family: system-ui, -apple-system, sans-serif;">
      <div style="text-align: center;">
        <div style="width: 100px; height: 100px; border-radius: 20px; overflow: hidden; box-shadow: 0 15px 40px rgba(0,0,0,0.4); border: 3px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.1); margin: 0 auto 2rem;">
          <img src="/logo.png" alt="AfriRide" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.parentNode.style.background='rgba(16, 185, 129, 0.9)'; this.parentNode.style.display='flex'; this.parentNode.style.alignItems='center'; this.parentNode.style.justifyContent='center'; this.parentNode.innerHTML='<svg width=50 height=50 viewBox=0 0 24 24 fill=none stroke=white stroke-width=2><path d=M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z/><circle cx=12 cy=10 r=3/></svg>';" />
        </div>
        <h1 style="font-size: clamp(3rem, 8vw, 5rem); font-weight: 900; margin: 0 0 1rem 0; text-shadow: 0 6px 15px rgba(0,0,0,0.5);">AfriRide</h1>
        <div style="font-size: clamp(1.2rem, 4vw, 1.6rem); margin-bottom: 2rem; opacity: 0.95;">Africa's Super App</div>
        <div style="font-size: 1.1rem; opacity: 0.8;">📍 Personalizing recommendations for your location...</div>
      </div>
    </div>
  `;
  
  // Load React app
  try {
    const root = createRoot(rootElement);
    root.render(<App />);
  } catch (error) {
    console.error('React render error:', error);
  }
} else {
  console.error('Root element not found!');
}