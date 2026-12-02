import { createContext } from "react";
import type { AdminUser } from "../../../types/admin";

export type AdminAuthContextValue = {
  user: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);
