import { Link, useLocation } from "wouter";
import { Home, Grid3X3, ShoppingBag, Scissors, Building2 } from "lucide-react";
import { useCartStore } from "@/lib/store";

const BottomNav = () => {
  const [location] = useLocation();
  const totalItems = useCartStore((s) => s.totalItems());

  if (location.startsWith("/admin")) return null;

  const items = [
    { label: "Home",          icon: Home,        to: "/",                active: location === "/" },
    { label: "Loja",          icon: Grid3X3,     to: "/produtos",        active: location.startsWith("/produtos") || location.startsWith("/produto") },
    { label: "Carrinho",      icon: ShoppingBag, to: "/carrinho",        active: location === "/carrinho",        badge: totalItems },
    { label: "Escolas",       icon: Building2,   to: "/escolas",         active: location === "/escolas" },
    { label: "Personalizados", icon: Scissors,   to: "/personalizados",  active: location === "/personalizados" },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 z-50 bg-white/85 backdrop-blur-xl"
      style={{
        width: "100%",
        maxWidth: 480,
        borderTop: "1px solid rgba(0,0,0,0.06)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="flex items-center justify-around px-2 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              href={item.to}
              className="flex flex-col items-center gap-0.5 relative min-w-[56px] py-1"
            >
              {/* Active pill background */}
              <div className={`relative flex items-center justify-center w-10 h-7 rounded-xl transition-all duration-200 ${item.active ? "bg-blue-50" : ""}`}>
                <Icon
                  size={19}
                  strokeWidth={item.active ? 2.5 : 1.8}
                  className={item.active ? "text-blue-700" : "text-gray-400"}
                />
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1D4ED8] text-white text-[9px] font-black flex items-center justify-center leading-none">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[9px] font-bold transition-colors duration-200 ${item.active ? "text-blue-700" : "text-gray-400"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
