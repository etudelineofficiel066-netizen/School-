import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProfile } from "./types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isPremium: boolean;
  login: (user: UserProfile) => Promise<void>;
  logout: () => Promise<void>;
  setPremium: (value: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_KEY = "@examprep_user";
const PREMIUM_KEY = "@examprep_premium";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem(USER_KEY);
      const premiumStored = await AsyncStorage.getItem(PREMIUM_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
      if (premiumStored === "true") {
        setIsPremium(true);
      }
    } catch (e) {
      console.error("Failed to load user", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(userData: UserProfile) {
    setUser(userData);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
  }

  async function logout() {
    setUser(null);
    setIsPremium(false);
    await AsyncStorage.removeItem(USER_KEY);
    await AsyncStorage.removeItem(PREMIUM_KEY);
  }

  async function setPremiumValue(value: boolean) {
    setIsPremium(value);
    await AsyncStorage.setItem(PREMIUM_KEY, value ? "true" : "false");
  }

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isPremium,
      login,
      logout,
      setPremium: setPremiumValue,
    }),
    [user, isLoading, isPremium],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
