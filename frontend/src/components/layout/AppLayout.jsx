import { Bell, Heart, Home, LayoutDashboard, LogOut, Menu, MessageCircle, Package, Search, User, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { Button } from "../ui/Button";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/marketplace", label: "Marketplace", icon: Package },
  { to: "/wanted", label: "Wanted", icon: Search },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/profile", label: "Profile", icon: User }
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-campus text-white" : "text-slate-600 hover:bg-slate-100 hover:text-ink"}`;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-campus font-black text-white">CM</span>
            <span className="text-lg font-black text-ink">Campus Marketplace</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                <item.icon className="h-4 w-4" /> {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {isAuthenticated ? (
              <>
                <Bell className="h-5 w-5 text-slate-500" />
                <Button variant="ghost" onClick={handleLogout} title="Log out"><LogOut className="h-4 w-4" /></Button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-md px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Login</Link>
                <Link to="/register" className="rounded-md bg-campus px-4 py-2 text-sm font-semibold text-white">Register</Link>
              </>
            )}
          </div>
          <button className="rounded-md p-2 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div className="border-t border-slate-200 bg-white p-4 lg:hidden">
            <nav className="grid gap-1">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={linkClass}>
                  <item.icon className="h-4 w-4" /> {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <Button variant="secondary" className="w-full" onClick={handleLogout}>Log out</Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="rounded-md border border-slate-200 px-4 py-2 text-center text-sm font-semibold">Login</Link>
                  <Link to="/register" className="rounded-md bg-campus px-4 py-2 text-center text-sm font-semibold text-white">Register</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        Built for verified campus communities.
      </footer>
    </div>
  );
}
