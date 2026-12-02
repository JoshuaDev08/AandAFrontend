import { Navigate, Outlet, useLocation } from "react-router";
import { useAdminAuth } from "./useAdminAuth";

export default function RequireAdmin() {
  const { user, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-base-200">
        <span
          className="loading loading-spinner loading-lg text-primary"
          aria-label="Loading admin session"
        />
      </main>
    );
  }

  if (!user)
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}
