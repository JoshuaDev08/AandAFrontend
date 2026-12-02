import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { adminApi } from "../../../api/adminApi";
import type { AdminUser } from "../../../types/admin";
import { AdminAuthContext } from "./adminAuthState";

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let current = true;
    adminApi
      .me()
      .then((currentUser) => {
        if (current) setUser(currentUser);
      })
      .catch(() => {
        if (current) setUser(null);
      })
      .finally(() => {
        if (current) setIsLoading(false);
      });

    return () => {
      current = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await adminApi.csrfCookie();
    setUser(await adminApi.login(email, password));
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, login, logout }),
    [user, isLoading, login, logout]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}
