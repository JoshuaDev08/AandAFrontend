import { useState } from "react";
import { Outlet } from "react-router";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopbar from "../components/AdminTopbar";

export default function AdminLayout() {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const sidebarClass =
    "fixed inset-y-0 left-0 z-50 w-[280px] transition-transform duration-300 lg:translate-x-0 " +
    (mobileNavigationOpen ? "translate-x-0" : "-translate-x-full");

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      {mobileNavigationOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavigationOpen(false)}
          className="fixed inset-0 z-40 bg-primary/40 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <aside className={sidebarClass}>
        <AdminSidebar onNavigate={() => setMobileNavigationOpen(false)} />
      </aside>
      <div className="min-h-screen lg:pl-[280px]">
        <AdminTopbar onMenuClick={() => setMobileNavigationOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
