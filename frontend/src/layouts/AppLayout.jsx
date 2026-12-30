import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, CircleDollarSign, LayoutDashboard, LogOut, Menu, Wallet, X } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext.jsx";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: CircleDollarSign },
  { to: "/budget", label: "Monthly budget", icon: Wallet }
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", {
        replace: true,
        state: { authMessage: "Signed out on this device, but the server could not confirm logout. Your session may remain active until it expires." }
      });
    }
  }

  return (
    <div className="app-shell">
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><BarChart3 size={21} /></span><span>ExpenseEase</span></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="main-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-summary"><div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || "U"}</div><div><strong>{user?.name}</strong><span>Personal account</span></div></div>
          <button className="logout-button" onClick={handleLogout}><LogOut size={17} />Sign out</button>
        </div>
        <button className="mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div><span className="topbar-eyebrow">PERSONAL FINANCE</span><strong>Good money habits start here</strong></div>
          <div className="topbar-date">{new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date())}</div>
        </header>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}
