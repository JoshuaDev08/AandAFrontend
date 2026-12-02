import { NavLink } from "react-router";
import { BedDouble, CalendarDays, LayoutDashboard, ShieldCheck, Users } from "lucide-react";
import { useAdminAuth } from "../auth/useAdminAuth";

type AdminSidebarProps = { onNavigate?: () => void };
const baseLink = "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition-colors";

export default function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const { user } = useAdminAuth();

  return (
    <div className="flex h-full flex-col bg-primary px-5 py-6 text-white">
      <NavLink to="/admin" onClick={onNavigate} className="flex items-center gap-3 px-2">
        <span className="grid size-11 place-items-center rounded-xl border border-white/15 bg-white/10 font-serif text-lg">A&A</span>
        <span><span className="block font-serif text-lg leading-none">Garden Suites</span><span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/50">Operations</span></span>
      </NavLink>

      <div className="mt-10 px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">Workspace</div>
      <nav className="mt-3 space-y-1" aria-label="Admin navigation">
        <NavLink end to="/admin" onClick={onNavigate} className={({ isActive }) => baseLink + (isActive ? " bg-white text-primary shadow-sm" : " text-white/75 hover:bg-white/10 hover:text-white")}>
          <LayoutDashboard size={17} strokeWidth={1.7} /> Overview
        </NavLink>
        {user?.permissions.includes("bookings.view") && (
          <NavLink to="/admin/bookings" onClick={onNavigate} className={({ isActive }) => baseLink + (isActive ? " bg-white text-primary shadow-sm" : " text-white/75 hover:bg-white/10 hover:text-white")}>
            <CalendarDays size={17} strokeWidth={1.7} /> Reservations
          </NavLink>
        )}
        {user?.permissions.includes("users.manage") && (
          <NavLink to="/admin/staff" onClick={onNavigate} className={({ isActive }) => baseLink + (isActive ? " bg-white text-primary shadow-sm" : " text-white/75 hover:bg-white/10 hover:text-white")}>
            <Users size={17} strokeWidth={1.7} /> Team access
          </NavLink>
        )}
      </nav>

      <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.06] p-4">
        <span className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/60"><ShieldCheck size={14} className="text-accent" />Private workspace</span>
        <p className="mt-2 text-xs leading-5 text-white/50">Staff data is limited to your assigned resort locations.</p>
      </div>
      <div className="mt-5 flex items-center gap-2 px-2 text-[10px] text-white/35"><BedDouble size={13} />A&A Garden Suites · Admin</div>
    </div>
  );
}
