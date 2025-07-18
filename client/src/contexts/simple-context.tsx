import React, { createContext, useContext, ReactNode } from 'react';

// Simple context that doesn't use hooks that cause null reference errors
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  rating?: string;
  totalRatings?: number;
}

interface SimpleContextType {
  user: User | null;
  isAuthenticated: boolean;
}

const SimpleContext = createContext<SimpleContextType>({
  user: null,
  isAuthenticated: false,
});

export function SimpleContextProvider({ children }: { children: ReactNode }) {
  // Use static values to avoid hook issues
  const value: SimpleContextType = {
    user: null,
    isAuthenticated: false,
  };

  return (
    <SimpleContext.Provider value={value}>
      {children}
    </SimpleContext.Provider>
  );
}

export function useAuth() {
  return useContext(SimpleContext);
}

// Language context functions to satisfy imports
export type Language = "en" | "sw" | "st";

export function useLanguage() {
  return {
    language: "en" as Language,
    setLanguage: () => {},
    t: (key: string) => key
  };
}