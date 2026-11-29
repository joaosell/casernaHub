import { useEffect, useState, type ReactNode } from "react";
import {
  authApi,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from "../api/auth";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    authApi
      .me()
      .catch(() => null)
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(input: LoginInput) {
    const loggedUser = await authApi.login(input);
    setUser(loggedUser);
    return loggedUser;
  }

  async function register(input: RegisterInput) {
    const createdUser = await authApi.register(input);
    setUser(createdUser);
    return createdUser;
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext value={{ user, isLoading, login, register, logout, setUser }}>
      {children}
    </AuthContext>
  );
}
