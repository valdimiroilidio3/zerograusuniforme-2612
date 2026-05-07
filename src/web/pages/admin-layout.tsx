import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Tag, ShoppingCart,
  LogOut, Menu, X, ExternalLink, ChevronRight,
  Users, Palette, Scissors,
} from "lucide-react";
import { useNewOrders } from "@/lib/useNewOrders";

const NAV = [
  { to: "/admin",                 label: "Dashboard",      icon: LayoutDashboard, exact: true },
  { to: "/admin/produtos",        label: "Produtos",        icon: Package },
  { to: "/admin/encomendas",      label: "Encomendas",      icon: ShoppingCart },
  { to: "/admin/personalizados",  label: "Personalizados",  icon: Scissors },
  { to: "/admin/utilizadores",    label: "Utilizadores",    icon: Users },
  { to: "/admin/categorias",      label: "Categorias",      icon: Tag },
  { to: "/admin/personalizacao",  label: "Personalização",  icon: Palette },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const { newCount, newCustomCount, markSeen, markSeenCustom } = useNewOrders(true);

  useEffect(() => {
    const token = localStorage.getItem("zg_token");
    if (!token) { navigate("/admin/login"); return; }
    fetch("/api/admin/verify", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => {
      if (!r.ok) { localStorage.removeItem("zg_token"); navigate("/admin/login"); }
    }).catch(() => { navigate("/admin/login"); });
  }, [navigate]);

  useEffect(() => {
    setOpen(false);
    if (location.startsWith("/admin/encomendas"))     markSeen();
    if (location.startsWith("/admin/personalizados")) markSeenCustom();
  }, [location, markSeen, markSeenCustom]);

  const logout = () => { localStorage.removeItem("zg_token"); navigate("/admin/login"); };

  return (
    <div className="min-h-screen bg-gray-50 flex" style={{ maxWidth: "100%", margin: 0 }}>

      {/* ── SIDEBAR ──────────────────────────────────────────────── */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-gray-100
        transition-transform duration-200
        w-52 lg:translate-x-0 lg:static
        ${open ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-gray-100">
          <img src="/logo.png" alt="" className="w-7 h-7 object-contain rounded-lg" />
          <div>
            <p className="text-xs font-black tracking-tight leading-none">ZERO GRAUS</p>
            <p className="text-[9px] text-gray-400 mt-0.5 font-medium uppercase tracking-widest">Admin</p>
          </div>
          <button className="lg:hidden ml-auto text-gray-400" onClick={() => setOpen(false)}>
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact ? location === item.to : location.startsWith(item.to);
            const badge =
              item.to === "/admin/encomendas"    ? newCount :
              item.to === "/admin/personalizados" ? newCustomCount : 0;
            return (
              <Link
                key={item.to}
                href={item.to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? "bg-gray-900 text-white"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon size={14} strokeWidth={active ? 2.5 : 2} />
                {item.label}
                {badge > 0 ? (
                  <span className="ml-auto bg-red-500 text-white text-[9px] font-black min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1">
                    {badge > 99 ? "99+" : badge}
                  </span>
                ) : active ? (
                  <ChevronRight size={11} className="ml-auto opacity-60" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-gray-100 space-y-0.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-all"
          >
            <ExternalLink size={13} /> Ver Loja
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut size={13} /> Terminar Sessão
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* ── MAIN ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-4 h-11 flex items-center gap-3 sticky top-0 z-30">
          <button
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
            onClick={() => setOpen(true)}
          >
            <Menu size={16} />
          </button>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest hidden lg:block">
            {NAV.find((n) => n.exact ? location === n.to : location.startsWith(n.to))?.label ?? "Admin"}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gray-900 flex items-center justify-center">
              <span className="text-white text-[9px] font-black">A</span>
            </div>
            <span className="text-xs font-semibold text-gray-600 hidden sm:block">Admin</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
