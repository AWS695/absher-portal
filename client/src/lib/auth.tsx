import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (discordId: string, username: string, avatar?: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isReviewer: boolean;
  getAuthHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("absher_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (discordId: string, username: string, avatar?: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discordId, username, avatar }),
      });
      const data = await response.json();
      setUser(data.user);
      localStorage.setItem("absher_user", JSON.stringify(data.user));
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("absher_user");
  };

  const isAdmin = user?.role === "admin";
  const isReviewer = user?.role === "reviewer" || user?.role === "admin";

  const getAuthHeaders = () => {
    if (!user) return {};
    return { "X-User-Id": user.id };
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAdmin, isReviewer, getAuthHeaders }}>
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
