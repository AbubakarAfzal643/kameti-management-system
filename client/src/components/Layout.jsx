import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  History,
  Settings,
  Menu,
  X,
  Coins,
  LogOut,
  Shield,
  User,
  Globe,
  Receipt,
} from "lucide-react";
import { todayLabel } from "../utils/format.js";
import { MorphingSpinner } from "./MorphingSpinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const TITLES = {
  "/admin/dashboard": "Admin Dashboard",
  "/admin/collection": "Payment Collection",
  "/admin/members": "Member Management",
  "/admin/payouts": "Payout Schedule & Draws",
  "/admin/history": "Audit History & Logs",
  "/admin/settings": "Circle Configuration",

  "/member/dashboard": "Member Dashboard",
  "/member/members": "Circle Members",
  "/member/payouts": "Payout Schedule",
  "/member/history": "Payment History",
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { role, isAdmin, logout } = useAuth();
  const { push } = useToast();

  const title = TITLES[location.pathname] || (isAdmin ? "Admin Portal" : "Member Portal");

  useEffect(() => {
    setNavigating(true);
    const timer = setTimeout(() => {
      setNavigating(false);
    }, 120);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 8);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  const navItems = isAdmin
    ? [
        { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin/collection", label: "Payment Collection", icon: Receipt },
        { to: "/admin/members", label: "Members", icon: Users },
        { to: "/admin/payouts", label: "Payout Schedule", icon: CalendarCheck },
        { to: "/admin/history", label: "History", icon: History },
        { to: "/admin/settings", label: "Settings", icon: Settings },
      ]
    : [
        { to: "/member/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/member/members", label: "Members", icon: Users },
        { to: "/member/payouts", label: "Payout Schedule", icon: CalendarCheck },
        { to: "/member/history", label: "History", icon: History },
      ];

  function handleLogout() {
    logout();
    push("Logged out successfully", "info");
    navigate("/login", { replace: true });
  }

  const SidebarContent = ({ showBrand = true }) => (
    <>
      {/* Brand & Logo with glowing glass pill */}
      {showBrand && (
        <div className="mb-7 flex items-center justify-between px-1">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/40 transition-transform duration-200 group-hover:scale-105">
              <Coins size={20} strokeWidth={2.2} className="text-white stroke-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-base font-bold tracking-tight text-white">Kameti</p>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 status-dot-pulse" />
              </div>
              <p className="text-[11px] font-medium text-muted">
                {isAdmin ? "Admin Portal" : "Member Portal"}
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* Role Indicator Banner in Sidebar (Dark Frosted Glass) */}
      <div
        className={`mb-5 flex items-center gap-2.5 rounded-xl p-3 text-xs font-semibold backdrop-blur-md transition-all ${
          isAdmin
            ? "border border-emerald-500/25 bg-emerald-950/30 text-emerald-300 shadow-[inset_0_1px_0_rgba(16,185,129,0.15)]"
            : "border border-sky-500/25 bg-sky-950/30 text-sky-300 shadow-[inset_0_1px_0_rgba(56,189,248,0.15)]"
        }`}
      >
        <div
          className={`flex h-6 w-6 items-center justify-center rounded-lg font-bold ${
            isAdmin
              ? "bg-emerald-500/20 text-white border border-emerald-500/40"
              : "bg-sky-500/20 text-white border border-sky-500/40"
          }`}
        >
          {isAdmin ? <Shield size={13} className="text-white stroke-white" /> : <User size={13} className="text-white stroke-white" />}
        </div>
        <div className="min-w-0">
          <p className="font-bold leading-tight">{isAdmin ? "Admin Access" : "Member Access"}</p>
          <p className="text-[10px] font-normal opacity-80">
            {isAdmin ? "Full Read & Edit Rights" : "Secure Read-Only Access"}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `skeuo-nav-link group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent text-emerald-300 font-semibold border border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.12)]"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 hover:border-white/5 border border-transparent"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={`transition-transform duration-200 group-hover:scale-110 text-white stroke-white`}
                />
                <span className="tracking-wide">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Footer with Logout & Landing Link */}
      <div className="mt-auto border-t border-white/10 pt-4 px-1 flex flex-col gap-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 transition-colors border border-transparent hover:border-white/10"
        >
          <Globe size={15} className="text-white stroke-white" />
          <span>Public Landing Page</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/40 hover:text-rose-200 hover:border-rose-500/30 border border-transparent transition-colors w-full text-left"
        >
          <LogOut size={15} className="text-white stroke-white" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="skeuo-app-shell min-h-screen bg-canvas text-ink">
      {/* Desktop sidebar */}
      <aside className="skeuo-sidebar fixed inset-y-4 left-4 z-40 hidden w-60 flex-col border border-white/10 bg-[#0A0D15]/85 backdrop-blur-2xl p-5 lg:flex shadow-[4px_0_30px_rgba(0,0,0,0.5)]">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setOpen(false)}
          />
          <div className="skeuo-sidebar relative flex h-full w-[min(82vw,280px)] flex-col border-r border-white/10 bg-[#0A0D15]/95 backdrop-blur-2xl p-5 shadow-2xl animate-fadeIn">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-500/25 border border-emerald-400/30">
                  <Coins size={18} className="text-white stroke-white" />
                </div>
                <span className="font-bold text-white tracking-tight">Kameti</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.1] hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <X size={16} className="text-white stroke-white" />
              </button>
            </div>
            <SidebarContent showBrand={false} />
          </div>
        </div>
      )}

      {/* Main layout container */}
      <div className="lg:pl-64">
        {/* Sticky Header with Frosted Glass Effect */}
        <header
          className="skeuo-topbar sticky top-4 z-30 border-b border-white/10 bg-[#080B12]/80 backdrop-blur-xl shadow-sm"
          data-scrolled={isScrolled}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.1] hover:text-white lg:hidden transition-colors"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={18} className="text-white stroke-white" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-white sm:text-xl tracking-tight">
                  {title}
                </h1>
                <p className="truncate text-xs text-muted font-medium">{todayLabel()}</p>
              </div>
            </div>

            {/* Header Right Items: Role Pill & Logout */}
            <div className="flex items-center gap-2.5">
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
                  isAdmin
                    ? "border border-emerald-500/30 bg-emerald-950/50 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                    : "border border-sky-500/30 bg-sky-950/50 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.15)]"
                }`}
              >
                {isAdmin ? <Shield size={12} className="text-white stroke-white" /> : <User size={12} className="text-white stroke-white" />}
                <span>{isAdmin ? "Admin" : "Member"}</span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white hover:border-rose-500/40 hover:bg-rose-950/30 hover:text-rose-300 transition-all duration-150 shadow-xs"
                title="Logout"
              >
                <LogOut size={14} className="text-white stroke-white" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content with Smooth Transition & Loading State */}
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {navigating ? (
              <div className="flex flex-col items-center justify-center min-h-[55vh] gap-6 animate-fadeIn select-none">
                <MorphingSpinner size="xl" />
                <div className="flex flex-col items-center gap-1.5">
                  <p className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    Loading {title}...
                  </p>
                  <p className="text-xs text-muted">Syncing circle records</p>
                </div>
              </div>
            ) : (
              <div key={location.pathname} className="page-transition">
                <Outlet />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
