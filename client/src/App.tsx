import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { SimpleContextProvider } from "@/contexts/simple-context";

import Welcome from "@/pages/welcome";
import Auth from "@/pages/auth";
import FemaleOnlyRide from "@/pages/female-only-ride";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/auth" component={Auth} />
      <Route path="/female-only-ride" component={FemaleOnlyRide} />
      <Route>
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">AfriRide</h1>
            <p className="text-gray-600">Page not found</p>
            <a href="/" className="text-blue-500 hover:underline">Go to Home</a>
          </div>
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SimpleContextProvider>
        <div className="min-h-screen bg-background">
          <Toaster />
          <Router />
        </div>
      </SimpleContextProvider>
    </QueryClientProvider>
  );
}

export default App;
