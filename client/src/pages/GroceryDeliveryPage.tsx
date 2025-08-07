function GroceryDeliveryPage() {
  console.log('GroceryDeliveryPage component rendering...');
  return (
    <div style={{
      minHeight: '100vh',
      padding: '2rem',
      backgroundColor: '#f0f9ff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#10b981', fontSize: '2rem', marginBottom: '1rem' }}>
          🛒 GROCERY TEST WORKS!
        </h1>
        <p style={{ color: '#666', fontSize: '1.1rem' }}>
          Grocery delivery page is loading successfully.
        </p>
      </div>
    </div>
  );
}

export default GroceryDeliveryPage;