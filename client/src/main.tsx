import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  // Load React app immediately without static HTML
  console.log('Loading React app...');
  const root = createRoot(rootElement);
  root.render(<App />);
} else {
  console.error('Root element not found!');
}