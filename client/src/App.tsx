import React from 'react';

// Simplest possible working React component
function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      textAlign: 'center'
    }}>
      <div>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          🚗 AfriRide
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
          Your Journey, Our Priority
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={() => window.location.href = '/grocery-delivery'}
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.2)',
              border: '2px solid white',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            🛒 Grocery Delivery
          </button>
          
          <button 
            onClick={() => alert('AfriRide app is working!')}
            style={{
              padding: '1rem 2rem',
              background: 'white',
              border: '2px solid white',
              borderRadius: '10px',
              color: '#10b981',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            🚗 Test Button
          </button>
        </div>
        
        {/* Show grocery content if on grocery page */}
        {window.location.pathname === '/grocery-delivery' && (
          <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '15px',
            maxWidth: '800px'
          }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>🛒 Grocery Delivery</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <div>🥖 Pick n Pay</div>
                <small>R45 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <div>🛍️ Checkers</div>
                <small>R49.99 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <div>🌿 Woolworths</div>
                <small>R59.99 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                <div>🏪 SPAR</div>
                <small>R45 delivery</small>
              </div>
            </div>
            <button 
              onClick={() => window.location.href = '/'}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(255,255,255,0.2)',
                border: '2px solid white',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              ← Back to Home
            </button>
          </div>
        )}
        
        <div style={{ 
          marginTop: '2rem', 
          fontSize: '0.9rem', 
          opacity: 0.8 
        }}>
          App loaded successfully at {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

export default App;