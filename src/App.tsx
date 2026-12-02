import AppRoutes from "./routes/AppRoutes";
import { AdminAuthProvider } from "./features/admin/auth/AdminAuthProvider";

export default function App() {
  return (
    <AdminAuthProvider>
      <AppRoutes />
    </AdminAuthProvider>
  );
}
