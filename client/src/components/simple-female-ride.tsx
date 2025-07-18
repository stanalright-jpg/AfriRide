// Simplified female-only ride component without React hooks
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/queryClient";

export function SimpleFemaleRide() {
  const testFemaleDriverAPI = async () => {
    try {
      const response = await fetch('/api/drivers/female-only');
      const data = await response.json();
      console.log('Female drivers API response:', data);
      
      const resultDiv = document.getElementById('female-driver-result');
      if (resultDiv && data.length > 0) {
        const driver = data[0];
        resultDiv.innerHTML = `
          <div class="p-4 bg-pink-50 border border-pink-200 rounded-lg">
            <h3 class="font-semibold text-pink-800 mb-2">✓ Female Driver Available</h3>
            <div class="text-sm text-pink-700">
              <p><strong>Name:</strong> ${driver.user.name}</p>
              <p><strong>Vehicle:</strong> ${driver.vehicleModel}</p>
              <p><strong>Registration:</strong> ${driver.vehicleRegistration}</p>
              <p><strong>Rating:</strong> ${driver.user.rating}/5.0 (${driver.user.totalRatings} ratings)</p>
              <p><strong>Distance:</strong> ${driver.distance}km away</p>
              <p><strong>ETA:</strong> ${driver.estimatedArrival} minutes</p>
              <p class="mt-2 font-semibold text-pink-800">Safety Feature: Female-Only Rides ✓</p>
            </div>
          </div>
        `;
      } else {
        resultDiv.innerHTML = `
          <div class="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p class="text-yellow-800">No female drivers available at the moment</p>
          </div>
        `;
      }
    } catch (error) {
      console.error('API Error:', error);
      const resultDiv = document.getElementById('female-driver-result');
      if (resultDiv) {
        resultDiv.innerHTML = `
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-red-800">Error: ${error.message}</p>
          </div>
        `;
      }
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
        <div className="max-w-lg mx-auto">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">AfriRide</h1>
            <h2 className="text-xl font-semibold text-pink-600">Female-Only Rides</h2>
            <p className="text-sm text-gray-600 mt-2">Safe transportation by female drivers for female passengers</p>
          </div>

          {/* Safety Badge */}
          <div className="bg-white p-4 rounded-lg shadow-md mb-6 border-l-4 border-pink-500">
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-2">🛡️</span>
              <h3 className="font-semibold text-gray-800">Enhanced Safety Feature</h3>
            </div>
            <p className="text-sm text-gray-600">
              This service connects female passengers exclusively with verified female drivers 
              for added comfort and security.
            </p>
          </div>

          {/* API Test Section */}
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Find Female Drivers</h3>
            
            <button 
              onClick={testFemaleDriverAPI}
              className="w-full bg-pink-500 text-white py-3 px-4 rounded-lg hover:bg-pink-600 transition-colors font-semibold"
            >
              🔍 Search Available Female Drivers
            </button>
            
            <div id="female-driver-result" className="mt-4"></div>
          </div>

          {/* Navigation */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Quick Navigation</h3>
            <div className="space-y-3">
              <a href="/" className="block w-full bg-green-500 text-white py-2 px-4 rounded-lg text-center hover:bg-green-600 transition-colors">
                🏠 Home
              </a>
              <a href="/auth" className="block w-full bg-purple-500 text-white py-2 px-4 rounded-lg text-center hover:bg-purple-600 transition-colors">
                🔐 Login / Register
              </a>
              <a href="/service-selection" className="block w-full bg-blue-500 text-white py-2 px-4 rounded-lg text-center hover:bg-blue-600 transition-colors">
                🚗 All Services
              </a>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 text-sm text-gray-500">
            <p>AfriRide • Building safer communities across Africa</p>
          </div>
        </div>
      </div>
    </QueryClientProvider>
  );
}