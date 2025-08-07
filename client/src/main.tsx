import { createRoot } from "react-dom/client";
import "./index.css";

console.log('Starting AfriRide app...');

const rootElement = document.getElementById("root");

if (rootElement) {
  try {
    console.log('Loading AfriRide...');
    
    // Simplified working component first
    const SimpleAfriRide = () => {
      const handleNavigation = (path: string) => {
        window.location.href = path;
      };

      return (
        <div style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
          padding: '2rem 1rem',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h1 style={{
                fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
                fontWeight: '900',
                margin: '0 0 1rem 0',
                color: 'white',
                textShadow: '0 4px 12px rgba(0,0,0,0.4)',
                letterSpacing: '-0.02em'
              }}>
                🚗 AfriRide
              </h1>
              <div style={{
                fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
                color: 'rgba(255,255,255,0.95)',
                fontWeight: '600',
                marginBottom: '2rem'
              }}>
                Africa's Super App
              </div>
            </div>

            {/* Services Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem',
              marginBottom: '3rem'
            }}>
              {[
                { path: '/city-heat-map', title: 'City Heat Map', icon: '📊', desc: 'Real-time demand insights' },
                { path: '/passenger', title: 'Book a Ride', icon: '🚗', desc: 'Safe & reliable transport' },
                { path: '/food-delivery', title: 'Food Delivery', icon: '🍕', desc: 'Local restaurant orders' },
                { path: '/grocery-delivery', title: 'Grocery Shopping', icon: '🛒', desc: 'Fresh groceries delivered' },
                { path: '/parcel-delivery', title: 'Parcel Delivery', icon: '📦', desc: 'Fast package shipping' },
                { path: '/driver', title: 'Drive & Earn', icon: '💰', desc: 'Join our driver network' }
              ].map((service, index) => (
                <div
                  key={index}
                  onClick={() => handleNavigation(service.path)}
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    borderRadius: '20px',
                    padding: '2.5rem 2rem',
                    textAlign: 'center',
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
                    color: 'white',
                    margin: '0 0 1rem 0'
                  }}>
                    {service.title}
                  </h3>
                  <p style={{
                    fontSize: '1rem',
                    color: 'rgba(255,255,255,0.85)',
                    margin: '0'
                  }}>
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '25px',
              padding: '2.5rem 2rem',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '2rem',
                textAlign: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: '900', color: '#10b981' }}>10+</div>
                  <div style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>African Cities</div>
                </div>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: '900', color: '#f59e0b' }}>50K+</div>
                  <div style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>Active Users</div>
                </div>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: '900', color: '#ef4444' }}>5%</div>
                  <div style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>Below Market</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };
    
    const root = createRoot(rootElement);
    root.render(<SimpleAfriRide />);
    console.log('AfriRide rendered successfully');
  } catch (error) {
    console.error('Error rendering AfriRide:', error);
    // Fallback content
    rootElement.innerHTML = '<div style="padding: 20px; background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%); min-height: 100vh; color: white; text-align: center;"><h1>🚗 AfriRide</h1><p>Loading...</p></div>';
  }
} else {
  console.error('Root element not found!');
}