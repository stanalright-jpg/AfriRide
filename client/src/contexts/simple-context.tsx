// Simplified context implementations to resolve React runtime errors
import type { UserWithDriver } from "@shared/schema";

// Simple auth state management without React hooks
let globalAuthState = {
  user: null as UserWithDriver | null,
  isLoading: false
};

// Initialize from localStorage
try {
  const savedUser = localStorage.getItem("afriride_user");
  if (savedUser) {
    globalAuthState.user = JSON.parse(savedUser);
  }
} catch (error) {
  console.error("Error parsing saved user:", error);
  localStorage.removeItem("afriride_user");
}

export function useAuth() {
  return {
    user: globalAuthState.user,
    setUser: (user: UserWithDriver | null) => {
      globalAuthState.user = user;
      if (user) {
        localStorage.setItem("afriride_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("afriride_user");
      }
    },
    isLoading: globalAuthState.isLoading
  };
}

// Simple language implementation
export function useLanguage() {
  return {
    language: "en" as const,
    setLanguage: () => {},
    t: (key: string) => key
  };
}

// Provider components that just pass through children
export function AuthProvider({ children }: { children: any }) {
  return children;
}

export function LanguageProvider({ children }: { children: any }) {
  return children;
}