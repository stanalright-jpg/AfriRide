import React from 'react';

function App() {
  console.log('App component is rendering');
  console.log('Window location:', window.location.href);
  
  // Also update the document title to verify React is running
  if (typeof document !== 'undefined') {
    document.title = 'AfriRide - React Working! - ' + new Date().toLocaleTimeString();
  }
  
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          🚗 AfriRide Working!
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
          React app is successfully running
        </p>
        <p style={{ fontSize: '1rem', opacity: 0.8 }}>
          Current URL: {window.location.pathname}
        </p>
        <p style={{ fontSize: '1rem', opacity: 0.8 }}>
          Time: {new Date().toLocaleTimeString()}
        </p>
        
        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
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
            🛒 Test Grocery Page
          </button>
          
          <button 
            onClick={() => alert('Button works! React is functional.')}
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.9)',
              border: '2px solid white',
              borderRadius: '10px',
              color: '#10b981',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            Test Alert
          </button>
        </div>
        
        {window.location.pathname === '/grocery-delivery' && (
          <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '15px',
            border: '2px solid rgba(255,255,255,0.3)'
          }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>🛒 Grocery Delivery</h2>
            <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              This is the grocery delivery section!
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                🥖 Pick n Pay<br/>
                <small>R45 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                🛍️ Checkers<br/>
                <small>R49.99 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                🌿 Woolworths<br/>
                <small>R59.99 delivery</small>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                🏪 SPAR<br/>
                <small>R45 delivery</small>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;