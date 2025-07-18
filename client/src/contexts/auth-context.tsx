// Simplified auth context to prevent React runtime errors
import type { UserWithDriver } from "@shared/schema";

interface AuthContextType {
  user: UserWithDriver | null;
  setUser: (user: UserWithDriver | null) => void;
  isLoading: boolean;
}

// Fallback implementation that works without React context
let currentUser: UserWithDriver | null = null;

// Check localStorage on module load
try {
  const savedUser = localStorage.getItem("afriride_user");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }
} catch (error) {
  console.error("Error parsing saved user:", error);
  localStorage.removeItem("afriride_user");
}

export function useAuth(): AuthContextType {
  const handleSetUser = (newUser: UserWithDriver | null) => {
    currentUser = newUser;
    if (newUser) {
      localStorage.setItem("afriride_user", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("afriride_user");
    }
  };

  return {
    user: currentUser,
    setUser: handleSetUser,
    isLoading: false
  };
}

// Dummy provider to satisfy component requirements
export function AuthProvider({ children }: { children: any }) {
  return children;
}
