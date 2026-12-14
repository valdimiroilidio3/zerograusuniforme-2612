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
  const [location, navigate] = useLocation();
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
    { to: "/colecao-escolar", label: "Coleção escolar" },
    { to: "/escolas",   label: "Escolas Parceiras" },
    { to: "/personalizados", label: "Personalizados" },
    { to: "/contacto",  label: "Contacto" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.06]">
        {location === "/" && <div className="hidden lg:flex bg-[#111] text-white items-center justify-between px-[5vw] h-8 text-[9px] font-medium tracking-[.12em] uppercase"><span>Uniformes para quem faz a diferença</span><div className="flex items-center gap-6"><Link href="/escolas">Escolas parceiras</Link><Link href="/contacto">Contacto</Link></div></div>}
        {location === "/" && <div className="hidden lg:grid grid-cols-[1fr_auto_1fr] items-center h-[76px] px-[5vw] bg-[#eeece8]/95">
          <nav aria-label="Navegação principal" className="flex items-center gap-6 xl:gap-9 text-[10px] font-semibold tracking-[.13em] uppercase"><Link href="/colecao-escolar">Coleção escolar</Link><Link href="/produtos?categoria=profissional">Profissional</Link><Link href="/produtos?categoria=seguran%C3%A7a">Segurança</Link></nav>
          <Link href="/" aria-label="Zero Graus — início" className="text-[24px] xl:text-[29px] font-black tracking-[-.07em] whitespace-nowrap">ZERO GRAUS<span className="text-blue-700">.</span></Link>
          <div className="flex items-center justify-end gap-5 xl:gap-7"><button onClick={() => setSearchOpen(true)} aria-label="Pesquisar produtos" className="flex items-center gap-2 text-[10px] font-semibold tracking-[.1em] uppercase hover:text-blue-700"><Search size={17} /> <span className="hidden xl:inline">Pesquisar</span></button><Link href="/carrinho" aria-label={`Carrinho, ${totalItems} produtos`} className="flex items-center gap-2 text-[10px] font-semibold tracking-[.1em] uppercase hover:text-blue-700"><ShoppingBag size={17} /> <span>Carrinho ({totalItems})</span></Link></div>
        </div>}
        <div className={`${location === "/" ? "hidden" : "hidden lg:flex"} max-w-[1280px] mx-auto h-[72px] px-6 xl:px-8 items-center gap-5 xl:gap-10`}>
          <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Zero Graus — início">
            <img src="/logo.png" alt="" className="w-10 h-10 object-contain" />
            <span className="leading-tight"><span className="block text-[15px] font-bold tracking-[-.04em]">ZERO GRAUS<span className="text-blue-700">.</span></span><span className="block text-[9px] font-medium tracking-[.12em] text-gray-400 uppercase">Uniformes & equipamentos</span></span>
          </Link>
          <nav aria-label="Navegação principal" className="flex items-center justify-center gap-4 xl:gap-7 flex-1">
            {links.map((link) => (
              <Link key={link.to} href={link.to} aria-current={location === link.to ? "page" : undefined} className={`text-[12px] font-medium whitespace-nowrap transition-colors hover:text-black ${location === link.to ? "text-blue-700" : "text-slate-500"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setSearchOpen(true)} aria-label="Pesquisar produtos" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100"><Search size={19} /></button>
            <Link href="/carrinho" aria-label={`Carrinho, ${totalItems} produtos`} className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100"><ShoppingBag size={19} />{totalItems > 0 && <span className="absolute top-0 right-0 bg-blue-700 text-white rounded-full min-w-4 h-4 px-1 text-[9px] flex items-center justify-center">{totalItems}</span>}</Link>
            <a href={waUrl("Olá! Gostaria de solicitar um orçamento.")} target="_blank" rel="noopener noreferrer" className="bg-[#111827] text-white rounded-full px-5 py-2.5 text-xs font-medium hover:bg-blue-700 transition-colors whitespace-nowrap">Pedir orçamento ↗</a>
          </div>
        </div>
        <div className="flex lg:hidden items-center justify-between px-4 h-14">
          {/* Left */}
          {back ? (
            <button
              onClick={() => window.history.length > 1 ? window.history.back() : navigate(back)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-black/[0.035] active:bg-gray-200 transition-colors"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
          ) : (
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-black/[0.035] active:bg-gray-200 transition-colors"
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
              <span className="text-[15px] font-bold tracking-[-.04em]">ZERO GRAUS</span>
            </Link>
          )}

          {/* Right */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Pesquisar"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-black/[0.035] active:bg-gray-200 transition-colors"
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
            className="w-[min(86vw,320px)] bg-white/95 backdrop-blur-2xl h-full flex flex-col shadow-2xl"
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
                aria-label="Fechar menu"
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
                  className="text-[15px] font-medium text-gray-800 py-4 px-4 rounded-2xl hover:bg-[#F7F7F7] active:bg-gray-100 transition-colors"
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
        <div className="fixed inset-0 z-[60] bg-white flex flex-col max-w-[480px] mx-auto shadow-2xl" style={{ animation: "fadeIn 0.2s ease" }}>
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
