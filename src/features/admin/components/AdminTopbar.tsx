import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu, UserRound } from "lucide-react";
import { useAdminAuth } from "../auth/useAdminAuth";

export default function AdminTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      queryClient.removeQueries({ queryKey: ["admin"] });
      navigate("/admin/login", { replace: true });
      setSigningOut(false);
    }
  }

  const initials = user?.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() ?? "AA";

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-base-300/70 bg-base-100/95 px-4 backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenuClick} className="btn btn-ghost btn-square lg:hidden" aria-label="Open admin navigation"><Menu size={20} /></button>
        <div><p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-base-content/45">Admin workspace</p><p className="mt-1 hidden text-xs text-base-content/65 sm:block">Manage your resort operations</p></div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-primary">{user?.name}</p><p className="mt-0.5 text-[10px] capitalize text-base-content/45">{user?.role.name}</p></div>
        <div className="dropdown dropdown-end">
          <button type="button" tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Open account menu"><span className="avatar placeholder"><span className="size-10 rounded-full bg-primary text-xs font-semibold text-primary-content">{initials}</span></span></button>
          <ul tabIndex={0} className="menu dropdown-content z-40 mt-3 w-60 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl">
            <li className="menu-title px-3 py-2"><span>{user?.email}</span></li>
            <li><button type="button" disabled={signingOut} onClick={() => void handleLogout()} className="text-error"><LogOut size={16} />{signingOut ? "Signing out…" : "Sign out"}</button></li>
            <li className="pointer-events-none mt-1 border-t border-base-200 pt-1"><span className="text-[10px]"><UserRound size={14} />{user?.role.name}</span></li>
          </ul>
        </div>
      </div>
    </header>
  );
}
