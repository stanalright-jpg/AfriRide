import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log('Starting AfriRide app...');
console.log('Current URL:', window.location.href);
console.log('Document ready state:', document.readyState);

const rootElement = document.getElementById("root");
console.log('Root element found:', !!rootElement);

if (rootElement) {
  try {
    console.log('Creating React root...');
    const root = createRoot(rootElement);
    console.log('React root created, rendering App...');
    root.render(<App />);
    console.log('React app render called successfully');
    
    // Add a timeout to check if React actually rendered
    setTimeout(() => {
      console.log('Checking if React rendered - Root innerHTML length:', rootElement.innerHTML.length);
      if (rootElement.innerHTML.length < 50) {
        console.error('React app did not render properly - innerHTML too short');
        rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center; font-family: Arial;"><h1>🚗 AfriRide Fallback</h1><p>React app failed to load. URL: ' + window.location.pathname + '</p><p>Time: ' + new Date().toLocaleTimeString() + '</p></div>';
      } else {
        console.log('React app appears to be working - content detected');
      }
    }, 1000);
    
  } catch (error) {
    console.error('Error rendering React app:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    // Fallback simple content
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center; font-family: Arial;"><h1>🚗 AfriRide Error Fallback</h1><p>Error: ' + (error instanceof Error ? error.message : 'Unknown error') + '</p><p>URL: ' + window.location.pathname + '</p></div>';
  }
} else {
  console.error('Root element not found!');
  document.body.innerHTML = '<div style="padding: 20px; background: red; color: white; text-align: center; font-family: Arial;"><h1>CRITICAL ERROR</h1><p>Root element #root not found in DOM</p></div>';
}