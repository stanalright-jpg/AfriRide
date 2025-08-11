import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  try {
    console.log('Loading full AfriRide app with routing...');
    const root = createRoot(rootElement);
    root.render(<App />);
    console.log('AfriRide app rendered successfully with proper routing');
  } catch (error) {
    console.error('Error rendering AfriRide:', error);
    // Fallback content
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center;"><h1>🚗 AfriRide</h1><p>Loading...</p></div>';
  }
} else {
  console.error('Root element not found!');
}