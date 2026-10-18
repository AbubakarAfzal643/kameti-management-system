import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Wallet,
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
} from "lucide-react";
import { todayLabel } from "../utils/format.js";
import { MorphingSpinner } from "./MorphingSpinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const TITLES = {
  "/admin/dashboard": "Admin Dashboard",
  "/admin/members": "Member Management",
  "/admin/contributions": "Contribution Ledger",
  "/admin/payouts": "Payout Schedule & Draws",
  "/admin/history": "Audit History & Logs",
  "/admin/settings": "Circle Configuration",

  "/member/dashboard": "Member Dashboard",
  "/member/members": "Circle Members",
  "/member/contributions": "Contribution Records",
  "/member/payouts": "Payout Schedule",
  "/member/history": "Payment History",
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { role, isAdmin, logout } = useAuth();
  const { push } = useToast();

  const title = TITLES[location.pathname] || (isAdmin ? "Admin Portal" : "Member Portal");

  useEffect(() => {
    setNavigating(true);
    const timer = setTimeout(() => {
      setNavigating(false);
    }, 320);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const navItems = isAdmin
    ? [
        { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin/members", label: "Members", icon: Users },
        { to: "/admin/contributions", label: "Contributions", icon: Wallet },
        { to: "/admin/payouts", label: "Payout Schedule", icon: CalendarCheck },
        { to: "/admin/history", label: "History", icon: History },
        { to: "/admin/settings", label: "Settings", icon: Settings },
      ]
    : [
        { to: "/member/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/member/members", label: "Members", icon: Users },
        { to: "/member/contributions", label: "Contributions", icon: Wallet },
        { to: "/member/payouts", label: "Payout Schedule", icon: CalendarCheck },
        { to: "/member/history", label: "History", icon: History },
      ];

  function handleLogout() {
    logout();
    push("Logged out successfully", "info");
    navigate("/login", { replace: true });
  }

  const SidebarContent = () => (
    <>
      {/* Brand & Logo */}
      <div className="mb-7 flex items-center justify-between px-1">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-[#087F5B] text-white shadow-md shadow-emerald-600/20">
            <Coins size={20} strokeWidth={2} />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-ink">Kameti</p>
            <p className="text-[11px] font-medium text-muted">
              {isAdmin ? "Admin Portal" : "Member Portal"}
            </p>
          </div>
        </Link>
      </div>

      {/* Role Indicator Banner in Sidebar */}
      <div
        className={`mb-5 flex items-center gap-2 rounded-xl p-2.5 text-xs font-semibold ${
          isAdmin
            ? "border border-emerald-200/80 bg-emerald-50 text-emerald-800"
            : "border border-blue-200/80 bg-blue-50 text-blue-800"
        }`}
      >
        <div
          className={`flex h-6 w-6 items-center justify-center rounded-lg ${
            isAdmin ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"
          }`}
        >
          {isAdmin ? <Shield size={13} /> : <User size={13} />}
        </div>
        <div className="min-w-0">
          <p className="font-bold leading-tight">{isAdmin ? "Admin Access" : "Member Access"}</p>
          <p className="text-[10px] font-normal opacity-85">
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
              `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-emerald-50 text-[#087F5B] font-semibold shadow-xs border border-emerald-200/60"
                  : "text-muted hover:bg-gray-100/70 hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={`transition-transform duration-150 group-hover:scale-110 ${
                    isActive ? "text-[#087F5B]" : "text-muted group-hover:text-ink"
                  }`}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Footer with Logout & Landing Link */}
      <div className="mt-auto border-t border-line pt-4 px-1 flex flex-col gap-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted hover:bg-gray-100 hover:text-ink transition-colors"
        >
          <Globe size={15} />
          <span>Public Landing Page</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors w-full text-left"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-white p-5 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => setOpen(false)}
          />
          <div className="relative flex h-full w-[min(82vw,280px)] flex-col border-r border-line bg-white p-5 shadow-2xl animate-fadeIn">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-[#087F5B] text-white">
                  <Coins size={18} />
                </div>
                <span className="font-bold text-ink">Kameti</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:bg-gray-50 hover:text-ink transition-colors"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main layout container */}
      <div className="lg:pl-64">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted hover:bg-gray-50 hover:text-ink lg:hidden transition-colors"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={18} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-ink sm:text-xl tracking-tight">
                  {title}
                </h1>
                <p className="truncate text-xs text-muted">{todayLabel()}</p>
              </div>
            </div>

            {/* Header Right Items: Role Pill & Logout */}
            <div className="flex items-center gap-2.5">
              <div
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isAdmin
                    ? "border border-emerald-200/80 bg-emerald-50 text-emerald-800"
                    : "border border-blue-200/80 bg-blue-50 text-blue-800"
                }`}
              >
                {isAdmin ? <Shield size={12} /> : <User size={12} />}
                <span>{isAdmin ? "Admin" : "Member"}</span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors shadow-2xs"
                title="Logout"
              >
                <LogOut size={14} />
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
                  <p className="text-base font-bold text-ink tracking-tight flex items-center gap-2">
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
