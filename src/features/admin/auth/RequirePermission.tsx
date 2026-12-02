import { Navigate, Outlet } from "react-router";
import { useAdminAuth } from "./useAdminAuth";

export default function RequirePermission({
  permission,
}: {
  permission: string;
}) {
  const { user } = useAdminAuth();
  return user?.permissions.includes(permission) ? (
    <Outlet />
  ) : (
    <Navigate to="/admin" replace />
  );
}
