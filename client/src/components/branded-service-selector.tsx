// No React import needed with current Vite setup

export default function BrandedServiceSelector() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      padding: '1.5rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Header with Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              border: '2px solid rgba(255,255,255,0.2)'
            }}>
              <img 
                src="/logo.png"
                alt="AfriRide Logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  // Create fallback with location pin
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  
                  const fallback = document.createElement('div');
                  fallback.style.cssText = `
                    width: 80px;
                    height: 80px;
                    background: transparent;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    backdrop-filter: blur(10px);
                  `;
                  fallback.innerHTML = `
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                  `;
                  
                  if (target.parentNode) {
                    target.parentNode.appendChild(fallback);
                  }
                }}
              />
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <h1 style={{ 
                fontSize: 'clamp(2.5rem, 6vw, 4rem)',
                fontWeight: '800',
                margin: 0,
                background: 'linear-gradient(45deg, #ffffff, #f0fdf4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 4px 8px rgba(0,0,0,0.3)',
                letterSpacing: '-0.02em'
              }}>
                AfriRide
              </h1>
              <div style={{ 
                fontSize: 'clamp(1rem, 3vw, 1.25rem)', 
                opacity: 0.95,
                fontWeight: '500',
                marginTop: '0.5rem'
              }}>
                Africa's Super App
              </div>
            </div>
          </div>
          
          <div style={{ 
            fontSize: 'clamp(0.9rem, 2.5vw, 1rem)', 
            opacity: 0.9,
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '20px',
            display: 'inline-block',
            backdropFilter: 'blur(10px)'
          }}>
            Choose Your Service
          </div>
        </div>

        {/* Services Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          {[
            { id: 'city-heat-map', title: 'City Heat Map', emoji: '📊', desc: 'Real-time demand insights', color: '#3b82f6' },
            { id: 'passenger', title: 'Book a Ride', emoji: '🚗', desc: 'Safe & reliable transport', color: '#10b981' },
            { id: 'food-delivery', title: 'Food Delivery', emoji: '🍕', desc: 'Local restaurant orders', color: '#f59e0b' },
            { id: 'grocery-delivery', title: 'Grocery Delivery', emoji: '🛒', desc: 'Fresh groceries delivered', color: '#8b5cf6' },
            { id: 'parcel-delivery', title: 'Parcel Delivery', emoji: '📦', desc: 'Fast package shipping', color: '#ef4444' },
            { id: 'driver', title: 'Drive & Earn', emoji: '💰', desc: 'Join our driver network', color: '#d97706' }
          ].map((service) => (
            <div
              key={service.id}
              onClick={() => window.location.href = `/${service.id}`}
              style={{
                background: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '16px',
                padding: '2rem 1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                color: 'white',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.background = 'rgba(255,255,255,0.2)';
                target.style.transform = 'translateY(-4px) scale(1.02)';
                target.style.boxShadow = '0 12px 40px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={(e) => {
                const target = e.currentTarget as HTMLElement;
                target.style.background = 'rgba(255,255,255,0.12)';
                target.style.transform = 'translateY(0) scale(1)';
                target.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{
                width: '4rem',
                height: '4rem',
                background: `${service.color}20`,
                backdropFilter: 'blur(10px)',
                border: `2px solid ${service.color}40`,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.5rem',
                boxShadow: `0 4px 16px ${service.color}30`
              }}>
                {service.emoji}
              </div>
              
              <h3 style={{ 
                fontSize: '1.3rem', 
                fontWeight: '700', 
                marginBottom: '0.75rem',
                margin: '0 0 0.75rem 0'
              }}>
                {service.title}
              </h3>
              
              <p style={{ 
                fontSize: '0.95rem', 
                opacity: 0.85,
                lineHeight: '1.4',
                margin: 0
              }}>
                {service.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Enhanced Stats Section */}
        <div style={{ 
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
          borderRadius: '20px',
          padding: '2rem',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '2rem',
            textAlign: 'center',
            color: 'white'
          }}>
            <div>
              <div style={{ 
                fontSize: 'clamp(2.5rem, 5vw, 3rem)', 
                fontWeight: '800',
                background: 'linear-gradient(45deg, #10b981, #34d399)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>10+</div>
              <div style={{ fontSize: '1rem', opacity: 0.9, fontWeight: '500' }}>African Cities</div>
            </div>
            
            <div>
              <div style={{ 
                fontSize: 'clamp(2.5rem, 5vw, 3rem)', 
                fontWeight: '800',
                background: 'linear-gradient(45deg, #f59e0b, #fbbf24)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>50K+</div>
              <div style={{ fontSize: '1rem', opacity: 0.9, fontWeight: '500' }}>Active Users</div>
            </div>
            
            <div>
              <div style={{ 
                fontSize: 'clamp(2.5rem, 5vw, 3rem)', 
                fontWeight: '800',
                background: 'linear-gradient(45deg, #ef4444, #f87171)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>5%</div>
              <div style={{ fontSize: '1rem', opacity: 0.9, fontWeight: '500' }}>Below Bolt Pricing</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}