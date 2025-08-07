console.log('🚀 Starting AfriRide app...');
console.log('📍 Current URL:', window.location.href);
console.log('📄 Document ready state:', document.readyState);

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log('📦 Imports loaded successfully');

const rootElement = document.getElementById("root");
console.log('🎯 Root element found:', !!rootElement);

if (rootElement) {
  try {
    console.log('⚛️ Creating React root...');
    const root = createRoot(rootElement);
    console.log('🎨 Rendering App component...');
    root.render(<App />);
    console.log('✅ React render called successfully');
    
    // Check if rendering worked
    setTimeout(() => {
      const content = rootElement.innerHTML;
      console.log('📏 Root content length:', content.length);
      console.log('📝 Root content preview:', content.substring(0, 100));
      
      if (content.length < 50) {
        console.error('❌ React app did not render - content too short');
        rootElement.innerHTML = `
          <div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center; font-family: Arial;">
            <h1>🚗 AfriRide Emergency Mode</h1>
            <p>React failed to load. Debugging info:</p>
            <p>URL: ${window.location.pathname}</p>
            <p>Time: ${new Date().toLocaleTimeString()}</p>
          </div>
        `;
      } else {
        console.log('✅ React app appears to be working!');
      }
    }, 500);
    
  } catch (error) {
    console.error('💥 Error rendering React app:', error);
    console.error('📋 Error details:', error instanceof Error ? error.message : 'Unknown error');
    console.error('📊 Stack trace:', error instanceof Error ? error.stack : 'No stack');
    
    rootElement.innerHTML = `
      <div style="padding: 20px; background: linear-gradient(135deg, #ef4444 0%, #f59e0b 100%); min-height: 100vh; color: white; text-align: center; font-family: Arial;">
        <h1>🚗 AfriRide Error Recovery</h1>
        <p>Error: ${error instanceof Error ? error.message : 'Unknown error'}</p>
        <p>URL: ${window.location.pathname}</p>
        <button onclick="window.location.reload()" style="padding: 10px 20px; background: white; color: red; border: none; border-radius: 5px; cursor: pointer; margin-top: 10px;">Reload Page</button>
      </div>
    `;
  }
} else {
  console.error('💀 CRITICAL: Root element #root not found!');
  document.body.innerHTML = `
    <div style="padding: 20px; background: red; color: white; text-align: center; font-family: Arial;">
      <h1>💀 CRITICAL ERROR</h1>
      <p>Root element #root not found in DOM</p>
      <p>This should never happen!</p>
    </div>
  `;
}