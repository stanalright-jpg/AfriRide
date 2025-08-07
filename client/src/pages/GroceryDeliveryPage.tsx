import React from 'react';

function GroceryDeliveryPage() {
  console.log('GroceryDeliveryPage rendering');
  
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
      <div style={{ textAlign: 'center', padding: '2rem', maxWidth: '1000px' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>
          🛒 AfriRide Grocery Delivery
        </h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem', opacity: 0.9 }}>
          Order groceries from top South African stores and get them delivered to your doorstep
        </p>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          <div style={{
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '15px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.transform = 'translateY(-5px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🥖</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Pick n Pay</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>South Africa's leading retailer</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Delivery: R45 • 45 min</p>
          </div>
          
          <div style={{
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '15px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.transform = 'translateY(-5px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🛍️</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Checkers</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Quality at competitive prices</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Delivery: R49.99 • 45 min</p>
          </div>
          
          <div style={{
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '15px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.transform = 'translateY(-5px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌿</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Woolworths</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Premium quality products</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Delivery: R59.99 • 45 min</p>
          </div>
          
          <div style={{
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '15px',
            cursor: 'pointer',
            border: '2px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.transform = 'translateY(-5px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🏪</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>SPAR</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Community-focused stores</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Delivery: R45 • 45 min</p>
          </div>
        </div>
        
        <div style={{ 
          background: 'rgba(255,255,255,0.1)', 
          padding: '1.5rem', 
          borderRadius: '15px',
          marginBottom: '2rem'
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>How It Works</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1rem' 
          }}>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛒</div>
              <p style={{ fontSize: '0.9rem' }}>Choose Store & Shop</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
              <p style={{ fontSize: '0.9rem' }}>Personal Shopper</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚚</div>
              <p style={{ fontSize: '0.9rem' }}>Fast Delivery</p>
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={() => window.location.href = '/'}
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.2)',
              border: '2px solid rgba(255,255,255,0.3)',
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
            ← Back to Home
          </button>
          
          <button 
            onClick={() => alert('Store selection coming soon!')}
            style={{
              padding: '1rem 2rem',
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '10px',
              color: '#10b981',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.9)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Start Shopping →
          </button>
        </div>
        
        <div style={{ 
          marginTop: '2rem', 
          fontSize: '0.8rem', 
          opacity: 0.7 
        }}>
          Page loaded at: {new Date().toLocaleTimeString()} | AfriRide Grocery Delivery System Working ✓
        </div>
      </div>
    </div>
  );
}

export default GroceryDeliveryPage;