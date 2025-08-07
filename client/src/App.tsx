import React from 'react';
import { Route, Switch } from 'wouter';
import GroceryDeliveryPage from './pages/GroceryDeliveryPage';

// Simple Home component
function HomePage() {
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
          🚗 AfriRide
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
          Your Journey, Our Priority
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
              fontSize: '1rem',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
            }}
          >
            🛒 Grocery Delivery
          </button>
          
          <button 
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.9)',
              border: '2px solid white',
              borderRadius: '10px',
              color: '#10b981',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.9)';
            }}
          >
            🚗 Request Ride
          </button>
        </div>
        
        <div style={{ 
          marginTop: '2rem', 
          fontSize: '0.9rem', 
          opacity: 0.7 
        }}>
          AfriRide - Connecting Africa, One Ride at a Time
        </div>
      </div>
    </div>
  );
}

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if ((this.state as any).hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontFamily: 'Arial, sans-serif',
          textAlign: 'center'
        }}>
          <div>
            <h1>⚠️ Something went wrong</h1>
            <p>Please refresh the page or contact support</p>
            <button 
              onClick={() => window.location.reload()}
              style={{
                padding: '1rem 2rem',
                background: 'white',
                border: 'none',
                borderRadius: '10px',
                color: '#ef4444',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: 'bold',
                marginTop: '1rem'
              }}
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return (this.props as any).children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <Switch>
        <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
        <Route path="/" component={HomePage} />
        <Route>
          {/* 404 fallback */}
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
              <h1>🚗 AfriRide</h1>
              <p>Page not found</p>
              <button 
                onClick={() => window.location.href = '/'}
                style={{
                  padding: '1rem 2rem',
                  background: 'rgba(255,255,255,0.9)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#10b981',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  marginTop: '1rem'
                }}
              >
                Go Home
              </button>
            </div>
          </div>
        </Route>
      </Switch>
    </ErrorBoundary>
  );
}

export default App;