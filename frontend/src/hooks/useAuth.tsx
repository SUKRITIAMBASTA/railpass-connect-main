"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";

type User = {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
};

type AuthContextType = {
  user: User | null;
  role: "admin" | "customer" | null;
  token: string | null;
  loading: boolean;
  login: (data: any) => Promise<{ role: "admin" | "customer" }>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  token: null,
  loading: true,
  login: async () => ({ role: "customer" }),
  signOut: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"admin" | "customer" | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Session Restoration with Verification
    const restoreSession = async () => {
      try {
        const savedUser = localStorage.getItem("user");
        const savedToken = localStorage.getItem("token");
        
        if (savedUser && savedToken) {
          const parsedUser = JSON.parse(savedUser);
          
          // Debugging log
          console.log("[Auth] Attempting to restore session for:", parsedUser.email);
          
          // Verify token is still valid with a quick 'me' check from the backend
          try {
            await api.users.getMe(savedToken);
            
            setUser(parsedUser);
            setToken(savedToken);
            const isAdmin = parsedUser.roles.some((r: string) => r === "ROLE_ADMIN" || r === "ADMIN");
            setRole(isAdmin ? "admin" : "customer");
            console.log("[Auth] Session verified and restored.");
          } catch (verifyErr) {
            console.warn("[Auth] Stale token detected during restoration. Clearing session.");
            signOut();
          }
        }
      } catch (err) {
        console.error("[Auth Error] Failed to restore session", err);
        signOut();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();

    // 2. Global 401 Listener
    const handleUnauthorized = (e: any) => {
      console.warn("[Auth Event] Received unauthorized signal from endpoint:", e.detail?.endpoint);
      signOut();
    };

    window.addEventListener("auth-unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth-unauthorized", handleUnauthorized);
  }, []);

  const login = async (data: any) => {
    const response = await api.auth.login(data);
    
    // Backend now returns fullName in the JWT response
    const userData: User = {
      id: response.id,
      email: response.email,
      fullName: response.fullName || "",
      roles: response.roles,
    };

    const isAdmin = userData.roles.some((r: string) => r === "ROLE_ADMIN" || r === "ADMIN");
    const assignedRole = isAdmin ? "admin" : "customer";

    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(userData));

    setUser(userData);
    setToken(response.token);
    setRole(assignedRole);
    
    return { role: assignedRole };
  };

  const signOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, token, loading, login, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
