import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  try {
    console.log('Rendering main App component...');
    
    const root = createRoot(rootElement);
    root.render(<App />);
    console.log('App rendered successfully');
  } catch (error) {
    console.error('Error rendering App:', error);
    // Fallback content
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center;"><h1>🚗 AfriRide</h1><p>Loading Error - Please refresh</p></div>';
  }
} else {
  console.error('Root element not found!');
}