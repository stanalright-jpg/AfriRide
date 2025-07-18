// Minimal test application to verify basic functionality
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";

export default function TestApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-center mb-8">AfriRide Test</h1>
          
          <div className="bg-white p-6 rounded-lg shadow mb-4">
            <h2 className="text-lg font-semibold mb-4">Female-Only Ride API Test</h2>
            <button 
              onClick={async () => {
                try {
                  const response = await fetch('/api/drivers/female-only');
                  const data = await response.json();
                  console.log('Female drivers:', data);
                  
                  const resultDiv = document.getElementById('api-result');
                  if (resultDiv) {
                    resultDiv.innerHTML = `
                      <div class="p-4 bg-green-50 border border-green-200 rounded">
                        <h3 class="font-semibold text-green-800">API Working!</h3>
                        <p class="text-sm text-green-600">Found ${data.length} female driver(s)</p>
                        ${data.length > 0 ? `<p class="text-sm">Driver: ${data[0].user.name}</p>` : ''}
                      </div>
                    `;
                  }
                } catch (error) {
                  console.error('API Error:', error);
                  const resultDiv = document.getElementById('api-result');
                  if (resultDiv) {
                    resultDiv.innerHTML = `
                      <div class="p-4 bg-red-50 border border-red-200 rounded">
                        <h3 class="font-semibold text-red-800">API Error</h3>
                        <p class="text-sm text-red-600">${error.message}</p>
                      </div>
                    `;
                  }
                }
              }}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
            >
              Test Female Drivers API
            </button>
            
            <div id="api-result" className="mt-4"></div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Navigation Test</h2>
            <div className="space-y-2">
              <a href="/" className="block w-full bg-green-500 text-white py-2 px-4 rounded text-center hover:bg-green-600">
                Home
              </a>
              <a href="/auth" className="block w-full bg-purple-500 text-white py-2 px-4 rounded text-center hover:bg-purple-600">
                Authentication
              </a>
              <a href="/female-only-ride" className="block w-full bg-pink-500 text-white py-2 px-4 rounded text-center hover:bg-pink-600">
                Female-Only Rides
              </a>
            </div>
          </div>
        </div>
      </div>
    </QueryClientProvider>
  );
}