import { SimpleFemaleRide } from "./components/simple-female-ride";

function App() {
  // Check URL path to determine which component to show
  const currentPath = window.location.pathname;
  
  if (currentPath === '/female-only-ride' || currentPath === '/') {
    return <SimpleFemaleRide />;
  }
  
  // For now, redirect all other paths to the working female-only ride demo
  window.location.href = '/';
  return <div>Redirecting...</div>;
}

export default App;
