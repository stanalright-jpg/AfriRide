import { Route, Switch } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/auth-context";
import { LanguageProvider } from "@/contexts/language-context";
import { CountryProvider } from "@/components/country-selector";

// Core pages that definitely exist
import Welcome from "@/pages/welcome";
import Auth from "@/pages/auth";
import GroceryDeliveryPage from "@/pages/GroceryDeliveryPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

// Simple fallback component for missing pages
function ComingSoon({ pageName }: { pageName: string }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-orange-500 to-red-500 flex items-center justify-center text-white">
      <div className="text-center p-8">
        <h1 className="text-4xl font-bold mb-4">🚗 AfriRide</h1>
        <p className="text-xl mb-4">{pageName} Coming Soon!</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="px-6 py-3 bg-white text-green-600 font-bold rounded-lg hover:bg-gray-100 transition-all"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CountryProvider>
        <LanguageProvider>
          <AuthProvider>
            <div className="min-h-screen bg-background">
              <Switch>
                {/* Working pages */}
                <Route path="/" component={Welcome} />
                <Route path="/auth" component={Auth} />
                <Route path="/grocery-delivery" component={GroceryDeliveryPage} />
                
                {/* Placeholder for other pages */}
                <Route path="/passenger">
                  {() => <ComingSoon pageName="Passenger Dashboard" />}
                </Route>
                <Route path="/driver">
                  {() => <ComingSoon pageName="Driver Dashboard" />}
                </Route>
                <Route path="/food-delivery">
                  {() => <ComingSoon pageName="Food Delivery" />}
                </Route>
                <Route path="/parcel-delivery">
                  {() => <ComingSoon pageName="Parcel Delivery" />}
                </Route>
                
                {/* 404 fallback */}
                <Route>
                  {() => (
                    <div className="min-h-screen bg-gradient-to-br from-green-600 via-orange-500 to-red-500 flex items-center justify-center text-white">
                      <div className="text-center">
                        <h1 className="text-4xl font-bold mb-4">🚗 AfriRide</h1>
                        <p className="text-xl mb-4">Page not found</p>
                        <button 
                          onClick={() => window.location.href = '/'}
                          className="px-6 py-3 bg-white text-green-600 font-bold rounded-lg hover:bg-gray-100"
                        >
                          Go Home
                        </button>
                      </div>
                    </div>
                  )}
                </Route>
              </Switch>
              
              <Toaster />
            </div>
          </AuthProvider>
        </LanguageProvider>
      </CountryProvider>
    </QueryClientProvider>
  );
}