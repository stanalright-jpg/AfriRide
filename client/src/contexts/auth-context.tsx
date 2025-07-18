import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { UserWithDriver } from "@shared/schema";

interface AuthContextType {
  user: UserWithDriver | null;
  setUser: (user: UserWithDriver | null) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserWithDriver | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem("afriride_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error parsing saved user:", error);
        localStorage.removeItem("afriride_user");
      }
    }
    setIsLoading(false);
  }, []);

  const handleSetUser = (newUser: UserWithDriver | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem("afriride_user", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("afriride_user");
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser: handleSetUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
