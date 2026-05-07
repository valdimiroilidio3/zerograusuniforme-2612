import { waUrl } from "@/lib/settings";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, X, ChevronLeft, ShoppingBag } from "lucide-react";
import { useSearchStore, useCartStore } from "@/lib/store";

interface NavbarProps {
  title?: string;
  back?: string;
}

const Navbar = ({ title, back }: NavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isOpen: searchOpen, setIsOpen: setSearchOpen } = useSearchStore();
  const [searchInput, setSearchInput] = useState("");
  const [, navigate] = useLocation();
  const totalItems = useCartStore((s) => s.totalItems());

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/produtos?search=${encodeURIComponent(searchInput.trim())}`);
      setSearchOpen(false);
      setSearchInput("");
    }
  };

  const links = [
    { to: "/",          label: "Início" },
    { to: "/produtos",  label: "Produtos" },
    { to: "/escolas",   label: "Escolas Parceiras" },
    { to: "/rastrear",  label: "Rastrear Encomenda" },
    { to: "/contacto",  label: "Contacto" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EBEBEB]" style={{ maxWidth: 480, margin: "0 auto" }}>
        <div className="flex items-center justify-between px-4 h-14">
          {/* Left */}
          {back ? (
            <button
              onClick={() => window.history.length > 1 ? window.history.back() : navigate(back)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F7F7F7] active:bg-gray-200 transition-colors"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
          ) : (
            <button
              onClick={() => setMobileOpen(true)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F7F7F7] active:bg-gray-200 transition-colors"
            >
              <Menu size={18} strokeWidth={2} />
            </button>
          )}

          {/* Center */}
          {title ? (
            <span className="text-sm font-black tracking-wide uppercase text-center flex-1 mx-4 truncate">
              {title}
            </span>
          ) : (
            <Link href="/" className="absolute left-1/2 -translate-x-1/2">
              <span className="text-lg font-black tracking-tighter">ZERO GRAUS</span>
            </Link>
          )}

          {/* Right */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F7F7F7] active:bg-gray-200 transition-colors"
            >
              <Search size={17} strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      {/* ── DRAWER ──────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] flex" onClick={() => setMobileOpen(false)}>
          <div
            className="w-[280px] bg-white h-full flex flex-col shadow-2xl"
            style={{ animation: "slideInLeft 0.25s cubic-bezier(0.16,1,0.3,1)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-5 border-b border-[#EBEBEB]">
              <div className="flex items-center gap-3">
                <img src="/og-image.png" alt="ZG" className="w-9 h-9 rounded-xl object-cover" />
                <div>
                  <p className="text-sm font-black leading-none">ZERO GRAUS</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Uniformes · Moçambique</p>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F7F7F7]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Links */}
            <nav className="flex flex-col px-3 py-4 gap-1 flex-1">
              {links.map((l) => (
                <Link
                  key={l.to}
                  href={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-bold text-gray-800 py-3 px-4 rounded-xl hover:bg-[#F7F7F7] active:bg-gray-100 transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Footer CTA */}
            <div className="p-4 border-t border-[#EBEBEB]">
              <a
                href={waUrl()}
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-black text-sm text-white"
                style={{ background: "#25D366" }}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
              >
                📞 +258 84 830 4000
              </a>
            </div>
          </div>
          {/* Overlay */}
          <div className="flex-1 bg-black/40 backdrop-blur-sm" />
        </div>
      )}

      {/* ── SEARCH OVERLAY ──────────────────────────────────────── */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] bg-white flex flex-col" style={{ maxWidth: 480, margin: "0 auto", animation: "fadeIn 0.2s ease" }}>
          <div className="flex items-center gap-3 px-4 py-4 border-b border-[#EBEBEB]">
            <button
              onClick={() => setSearchOpen(false)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F7F7F7]"
            >
              <ChevronLeft size={20} />
            </button>
            <form onSubmit={handleSearch} className="flex-1">
              <input
                autoFocus
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Pesquisar produtos..."
                className="w-full h-11 px-4 rounded-2xl bg-[#F0F0F0] text-sm font-medium"
              />
            </form>
          </div>
          <div className="px-4 pt-5">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Sugestões</p>
            {["Uniformes Escolares", "Mochilas", "Segurança Industrial", "Batas", "Calçado de Trabalho"].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSearchInput(s);
                  navigate(`/produtos?search=${encodeURIComponent(s)}`);
                  setSearchOpen(false);
                }}
                className="flex items-center gap-3 w-full text-left py-3.5 border-b border-[#F5F5F5] active:bg-gray-50"
              >
                <Search size={13} className="text-gray-300" />
                <span className="text-sm font-medium text-gray-700">{s}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to   { transform: translateX(0); }
        }
      `}</style>
    </>
  );
};

export default Navbar;
