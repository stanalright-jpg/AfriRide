#!/usr/bin/env node

// Test script for grocery store API connections

const BASE_URL = 'http://localhost:5000';

// Test data
const testLocation = {
  lat: -25.7479,
  lng: 28.2293,
  radius: 10
};

const testStore = {
  storeId: 'picknpay',
  storeLocationId: 'pretoria-central'
};

async function testGroceryAPIs() {
  console.log('🛒 Testing Grocery Store API Integration...\n');

  // Test 1: Get stores by location
  console.log('1. Testing store location API...');
  try {
    const storesResponse = await fetch(
      `${BASE_URL}/api/grocery/stores?lat=${testLocation.lat}&lng=${testLocation.lng}&radius=${testLocation.radius}`
    );
    const storesData = await storesResponse.json();
    
    if (storesResponse.ok) {
      console.log('✅ Stores API working');
      console.log(`   Found ${storesData.stores?.length || 0} stores`);
      if (storesData.configured_stores) {
        console.log(`   Configured APIs: ${storesData.configured_stores.join(', ')}`);
      }
    } else {
      console.log('❌ Stores API failed');
      console.log(`   Error: ${storesData.message}`);
    }
  } catch (error) {
    console.log('❌ Stores API connection failed');
    console.log(`   Error: ${error.message}`);
  }

  // Test 2: Get categories
  console.log('\n2. Testing categories API...');
  try {
    const categoriesResponse = await fetch(
      `${BASE_URL}/api/grocery/categories?storeId=${testStore.storeId}&storeLocationId=${testStore.storeLocationId}`
    );
    const categoriesData = await categoriesResponse.json();
    
    if (categoriesResponse.ok) {
      console.log('✅ Categories API working');
      console.log(`   Found ${categoriesData.length || 0} categories`);
    } else {
      console.log('❌ Categories API failed');
      console.log(`   Error: ${categoriesData.message}`);
      console.log(`   Suggestion: ${categoriesData.suggestion}`);
    }
  } catch (error) {
    console.log('❌ Categories API connection failed');
    console.log(`   Error: ${error.message}`);
  }

  // Test 3: Get products
  console.log('\n3. Testing products API...');
  try {
    const productsResponse = await fetch(
      `${BASE_URL}/api/grocery/products?storeId=${testStore.storeId}&storeLocationId=${testStore.storeLocationId}&categoryId=1`
    );
    const productsData = await productsResponse.json();
    
    if (productsResponse.ok) {
      console.log('✅ Products API working');
      console.log(`   Found ${productsData.length || 0} products`);
    } else {
      console.log('❌ Products API failed');
      console.log(`   Error: ${productsData.message}`);
      console.log(`   Suggestion: ${productsData.suggestion}`);
    }
  } catch (error) {
    console.log('❌ Products API connection failed');
    console.log(`   Error: ${error.message}`);
  }

  // Test 4: Test basket calculation
  console.log('\n4. Testing basket calculation API...');
  try {
    const basketData = {
      storeId: testStore.storeId,
      storeLocationId: testStore.storeLocationId,
      items: [
        { productId: 'banana-1kg', quantity: 2 },
        { productId: 'milk-2l', quantity: 1 }
      ]
    };

    const basketResponse = await fetch(
      `${BASE_URL}/api/grocery/basket/calculate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(basketData)
      }
    );
    const basketResult = await basketResponse.json();
    
    if (basketResponse.ok) {
      console.log('✅ Basket calculation API working');
      console.log(`   Total: R${basketResult.total || 'N/A'}`);
    } else {
      console.log('❌ Basket calculation API failed');
      console.log(`   Error: ${basketResult.message}`);
    }
  } catch (error) {
    console.log('❌ Basket calculation API connection failed');
    console.log(`   Error: ${error.message}`);
  }

  // Test 5: Test delivery estimate
  console.log('\n5. Testing delivery estimate API...');
  try {
    const deliveryData = {
      storeId: testStore.storeId,
      storeLocationId: testStore.storeLocationId,
      deliveryAddress: '123 Main Street, Pretoria Central, 0001'
    };

    const deliveryResponse = await fetch(
      `${BASE_URL}/api/grocery/delivery/estimate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deliveryData)
      }
    );
    const deliveryResult = await deliveryResponse.json();
    
    if (deliveryResponse.ok) {
      console.log('✅ Delivery estimate API working');
      console.log(`   Estimated time: ${deliveryResult.estimatedTime || 'N/A'} minutes`);
    } else {
      console.log('❌ Delivery estimate API failed');
      console.log(`   Error: ${deliveryResult.message}`);
    }
  } catch (error) {
    console.log('❌ Delivery estimate API connection failed');
    console.log(`   Error: ${error.message}`);
  }

  // Environment check
  console.log('\n📋 Environment Variable Check:');
  const requiredEnvVars = [
    'PICKNPAY_API_KEY',
    'CHECKERS_API_KEY', 
    'WOOLWORTHS_API_KEY',
    'SPAR_API_KEY'
  ];

  requiredEnvVars.forEach(envVar => {
    const isSet = process.env[envVar] ? '✅' : '❌';
    console.log(`   ${isSet} ${envVar}`);
  });

  console.log('\n🔧 Setup Instructions:');
  console.log('   1. Obtain API keys from grocery store partners');
  console.log('   2. Set environment variables (see GROCERY_API_SETUP.md)');
  console.log('   3. Test with sandbox URLs first');
  console.log('   4. Configure production URLs when ready');
  
  console.log('\n📖 For detailed setup instructions, see:');
  console.log('   - GROCERY_API_SETUP.md');
  console.log('   - Contact grocery store partnership teams');
  
  console.log('\n✨ Testing completed!');
}

// Run tests
testGroceryAPIs().catch(console.error);