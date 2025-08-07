// Minimal working service selector - no imports that could cause conflicts
export default function WorkingServiceSelector() {
  console.log('WorkingServiceSelector rendering...');
  
  const handleNavigation = (path: string) => {
    console.log('Navigating to:', path);
    window.location.href = path;
  };

  try {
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
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            {/* Logo Container */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              border: '3px solid rgba(255,255,255,0.3)'
            }}>
              <img 
                src="/logo.png"
                alt="AfriRide"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block'
                }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            </div>
            
            {/* Brand Text */}
            <div>
              <h1 style={{
                fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
                fontWeight: '900',
                margin: '0',
                color: 'white',
                textShadow: '0 4px 12px rgba(0,0,0,0.4)',
                letterSpacing: '-0.02em'
              }}>
                AfriRide
              </h1>
              <div style={{
                fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
                color: 'rgba(255,255,255,0.95)',
                fontWeight: '600',
                marginTop: '0.5rem'
              }}>
                Africa's Super App
              </div>
            </div>
          </div>
          
          <div style={{
            fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
            color: 'rgba(255,255,255,0.9)',
            background: 'rgba(255,255,255,0.15)',
            padding: '0.75rem 1.5rem',
            borderRadius: '25px',
            display: 'inline-block',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            Choose Your Service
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
            { path: '/city-heat-map', title: 'City Heat Map', icon: '📊', desc: 'Real-time demand insights', bg: '#3b82f6' },
            { path: '/passenger', title: 'Book a Ride', icon: '🚗', desc: 'Safe & reliable transport', bg: '#10b981' },
            { path: '/food-delivery', title: 'Food Delivery', icon: '🍕', desc: 'Local restaurant orders', bg: '#f59e0b' },
            { path: '/grocery-delivery', title: 'Grocery Shopping', icon: '🛒', desc: 'Fresh groceries delivered', bg: '#8b5cf6' },
            { path: '/parcel-delivery', title: 'Parcel Delivery', icon: '📦', desc: 'Fast package shipping', bg: '#ef4444' },
            { path: '/driver', title: 'Drive & Earn', icon: '💰', desc: 'Join our driver network', bg: '#d97706' }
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
                target.style.boxShadow = '0 15px 40px rgba(0,0,0,0.25)';
              }}
              onMouseLeave={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.transform = 'translateY(0) scale(1)';
                target.style.background = 'rgba(255,255,255,0.15)';
                target.style.boxShadow = '0 8px 32px rgba(0,0,0,0.15)';
              }}
            >
              <div style={{
                width: '4.5rem',
                height: '4.5rem',
                background: service.bg + '30',
                border: '2px solid ' + service.bg + '50',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.8rem',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 15px ' + service.bg + '40'
              }}>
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
                lineHeight: '1.5',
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            textAlign: 'center'
          }}>
            <div>
              <div style={{
                fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
                fontWeight: '900',
                color: 'black',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>10+</div>
              <div style={{ fontSize: '1.1rem', color: 'black', fontWeight: '500' }}>
                African Cities
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
                fontWeight: '900',
                color: 'black',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>50K+</div>
              <div style={{ fontSize: '1.1rem', color: 'black', fontWeight: '500' }}>
                Active Users
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
                fontWeight: '900',
                color: 'black',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>5%</div>
              <div style={{ fontSize: '1.1rem', color: 'black', fontWeight: '500' }}>
                Below Market Price
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
  } catch (error) {
    console.error('WorkingServiceSelector error:', error);
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <div>
          <h1>AfriRide Landing Page Error</h1>
          <p>There was an error loading the main page.</p>
          <button 
            onClick={() => window.location.href = '/test'}
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Try Test Page
          </button>
        </div>
      </div>
    );
  }
}