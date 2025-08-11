import { createRoot } from "react-dom/client";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  try {
    console.log('Creating simple working AfriRide component...');
    
    // Import SimpleApp directly to avoid complex routing issues
    import('./SimpleApp').then(({ default: SimpleApp }) => {
      console.log('Loading SimpleApp...');
      const root = createRoot(rootElement);
      root.render(<SimpleApp />);
      console.log('AfriRide SimpleApp rendered successfully');
    }).catch((error) => {
      console.error('Failed to load SimpleApp:', error);
      
      // Ultimate fallback
      const FallbackApp = () => (
        <div style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
          padding: '2rem 1rem',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', color: 'white', textAlign: 'center' }}>
            <h1 style={{
              fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
              fontWeight: '900',
              margin: '0 0 2rem 0',
              textShadow: '0 4px 12px rgba(0,0,0,0.4)',
              letterSpacing: '-0.02em'
            }}>
              🚗 AfriRide
            </h1>
            
            <div style={{
              fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
              margin: '0 0 3rem 0',
              fontWeight: '600'
            }}>
              Africa's Super App
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {[
                { path: '/passenger', title: 'Book a Ride', icon: '🚗', desc: 'Safe & reliable transport' },
                { path: '/food-delivery', title: 'Food Delivery', icon: '🍕', desc: 'Local restaurant orders' },
                { path: '/grocery-delivery', title: 'Grocery Shopping', icon: '🛒', desc: 'Fresh groceries delivered' },
                { path: '/parcel-delivery', title: 'Parcel Delivery', icon: '📦', desc: 'Fast package shipping' },
                { path: '/driver', title: 'Drive & Earn', icon: '💰', desc: 'Join our driver network' }
              ].map((service, index) => (
                <div
                  key={index}
                  onClick={() => {
                    console.log('Navigating to:', service.path);
                    window.location.pathname = service.path;
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    borderRadius: '20px',
                    padding: '2.5rem 2rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
                  }}
                  onMouseEnter={(e) => {
                    const target = e.currentTarget as HTMLElement;
                    target.style.transform = 'translateY(-5px) scale(1.02)';
                    target.style.background = 'rgba(255,255,255,0.25)';
                  }}
                  onMouseLeave={(e) => {
                    const target = e.currentTarget as HTMLElement;
                    target.style.transform = 'translateY(0) scale(1)';
                    target.style.background = 'rgba(255,255,255,0.15)';
                  }}
                >
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    {service.icon}
                  </div>
                  <h3 style={{
                    fontSize: '1.4rem',
                    fontWeight: '700',
                    margin: '0 0 1rem 0'
                  }}>
                    {service.title}
                  </h3>
                  <p style={{
                    fontSize: '1rem',
                    opacity: 0.85,
                    margin: '0'
                  }}>
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
      
      const root = createRoot(rootElement);
      root.render(<FallbackApp />);
      console.log('Ultimate fallback component rendered');
    });
    
  } catch (error) {
    console.error('Critical error:', error);
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center;"><h1>🚗 AfriRide</h1><p>Critical Loading Error</p></div>';
  }
} else {
  console.error('Root element not found!');
}