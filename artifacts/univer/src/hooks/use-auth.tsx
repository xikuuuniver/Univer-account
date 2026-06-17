import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetCurrentUser } from "@workspace/api-client-react";
import type { CurrentUser } from "@workspace/api-client-react/src/generated/api.schemas";
import { useLocation } from "wouter";

interface AuthContextType {
  user: CurrentUser | null;
  isLoading: boolean;
  setUser: (user: CurrentUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading: isQueryLoading, isError } = useGetCurrentUser();
  const [localUser, setLocalUser] = useState<CurrentUser | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user && !isError) {
      setLocalUser(user);
    } else if (isError) {
      setLocalUser(null);
    }
  }, [user, isError]);

  const logout = () => {
    setLocalUser(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user: localUser, isLoading: isQueryLoading, setUser: setLocalUser, logout }}>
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
