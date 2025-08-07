import React from "react";

export default function GroceryDeliveryPage() {
  console.log('GroceryDeliveryPage component loading...');
  
  return (
    <div style={{ 
      padding: '40px', 
      backgroundColor: '#f9fafb', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ 
          color: '#1f2937', 
          fontSize: '32px', 
          marginBottom: '16px',
          textAlign: 'center'
        }}>
          🛒 Grocery Delivery
        </h1>
        
        <p style={{ 
          color: '#6b7280', 
          fontSize: '18px',
          textAlign: 'center',
          marginBottom: '32px'
        }}>
          Fresh groceries delivered to your door from South Africa's top stores
        </p>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div style={{
            padding: '20px',
            border: '2px solid #e31e24',
            borderRadius: '8px',
            textAlign: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🛒</div>
            <h3 style={{ color: '#e31e24', margin: '0 0 8px 0' }}>Pick n Pay</h3>
            <p style={{ color: '#6b7280', margin: '0', fontSize: '14px' }}>Delivery R45.00</p>
          </div>
          
          <div style={{
            padding: '20px',
            border: '2px solid #00a651',
            borderRadius: '8px',
            textAlign: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>✓</div>
            <h3 style={{ color: '#00a651', margin: '0 0 8px 0' }}>Checkers</h3>
            <p style={{ color: '#6b7280', margin: '0', fontSize: '14px' }}>Delivery R49.99</p>
          </div>
          
          <div style={{
            padding: '20px',
            border: '2px solid #000000',
            borderRadius: '8px',
            textAlign: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🌿</div>
            <h3 style={{ color: '#000000', margin: '0 0 8px 0' }}>Woolworths</h3>
            <p style={{ color: '#6b7280', margin: '0', fontSize: '14px' }}>Delivery R59.99</p>
          </div>
          
          <div style={{
            padding: '20px',
            border: '2px solid #ff6600',
            borderRadius: '8px',
            textAlign: 'center',
            cursor: 'pointer'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⭐</div>
            <h3 style={{ color: '#ff6600', margin: '0 0 8px 0' }}>SPAR</h3>
            <p style={{ color: '#6b7280', margin: '0', fontSize: '14px' }}>Delivery R45.00</p>
          </div>
        </div>
        
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '24px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#1f2937', marginBottom: '12px' }}>How It Works</h3>
          <p style={{ color: '#6b7280', margin: '0' }}>
            1. Choose your store → 2. Add items to cart → 3. Personal shopper shops for you → 4. Fresh delivery to your door
          </p>
        </div>
        
        <div style={{ 
          marginTop: '24px', 
          textAlign: 'center',
          color: '#10b981',
          fontWeight: 'bold'
        }}>
          ✅ Routing works! Component loaded successfully!
        </div>
      </div>
    </div>
  );
}