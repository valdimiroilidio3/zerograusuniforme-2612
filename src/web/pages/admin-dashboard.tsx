import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Package, ShoppingCart, Users, TrendingUp, ArrowUpRight, ExternalLink, RefreshCw, Palette, Scissors } from "lucide-react";
import { ordersApi, type Order, type OrderStats } from "@/lib/api";
import { productsApi, type ApiProduct } from "@/lib/api";
import { customOrdersApi } from "@/lib/api";
import { useNewOrders } from "@/lib/useNewOrders";

const STATUS: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Pendente",   cls: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmado", cls: "bg-blue-50 text-blue-700" },
  delivered: { label: "Entregue",   cls: "bg-green-50 text-green-700" },
  cancelled: { label: "Cancelado",  cls: "bg-red-50 text-red-600" },
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-PT", { day: "2-digit", month: "short" });
}

// Build last-N-days sales chart data from orders
function buildChartData(orders: Order[], days = 14) {
  const now = new Date();
  const buckets: { label: string; value: number; date: string }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.push({ label: d.toLocaleDateString("pt-PT", { day: "2-digit", month: "short" }), value: 0, date: key });
  }
  orders.forEach((o) => {
    if (o.status === "cancelled") return;
    const key = o.createdAt.slice(0, 10);
    const bucket = buckets.find((b) => b.date === key);
    if (bucket) bucket.value += o.total;
  });
  return buckets;
}

function SalesChart({ orders }: { orders: Order[] }) {
  const data = buildChartData(orders, 14);
  const max = Math.max(...data.map((d) => d.value), 1);
  const totalPeriod = data.reduce((s, d) => s + d.value, 0);
  const activeDays  = data.filter((d) => d.value > 0).length;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-bold text-gray-700">Vendas — últimos 14 dias</p>
          <p className="text-[10px] text-gray-400 mt-0.5">
            {totalPeriod.toLocaleString()} MT · {activeDays} dia{activeDays !== 1 ? "s" : ""} com vendas
          </p>
        </div>
        <TrendingUp size={14} className="text-gray-300" />
      </div>
      <div className="flex items-end gap-1 h-20">
        {data.map((d, i) => {
          const pct = max > 0 ? (d.value / max) * 100 : 0;
          const isToday = i === data.length - 1;
          return (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
              {/* Tooltip */}
              {d.value > 0 && (
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] font-bold px-1.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {d.label}<br />{d.value.toLocaleString()} MT
                </div>
              )}
              <div className="w-full flex-1 flex items-end">
                <div
                  className={`w-full rounded-t transition-all ${
                    isToday ? "bg-gray-900" : d.value > 0 ? "bg-blue-500" : "bg-gray-100"
                  }`}
                  style={{ height: `${Math.max(pct, d.value > 0 ? 8 : 4)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[9px] text-gray-300">{data[0]?.label}</span>
        <span className="text-[9px] text-gray-500 font-semibold">Hoje</span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats]   = useState<OrderStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [customCount, setCustomCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { newCount, newCustomCount } = useNewOrders(true);

  const load = async () => {
    setLoading(true);
    try {
      const [s, o, p, co] = await Promise.all([
        ordersApi.stats(),
        ordersApi.list(),
        productsApi.list(),
        customOrdersApi.list(),
      ]);
      setStats(s);
      setAllOrders(o);
      setOrders(o.slice(0, 5));
      setProducts(p.slice(0, 5));
      setCustomCount(co.length);
    } catch {
      // fallback silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const statCards = stats ? [
    { label: "Produtos",       value: stats.totalProducts,                        sub: "no catálogo",   icon: Package,      bg: "bg-gray-900",    fg: "text-white" },
    { label: "Encomendas",     value: stats.totalOrders,                          sub: "total",          icon: ShoppingCart, bg: "bg-blue-600",    fg: "text-white" },
    { label: "Clientes",       value: stats.totalUsers,                           sub: "registados",     icon: Users,        bg: "bg-emerald-600", fg: "text-white" },
    { label: "Receita",        value: `${(stats.revenue / 1000).toFixed(1)}k MT`, sub: "confirmada",    icon: TrendingUp,   bg: "bg-blue-700",    fg: "text-white" },
  ] : [];

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">Zero Graus · Painel de Gestão</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="w-7 h-7 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors"
            title="Actualizar"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <Link href="/" className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors">
            <ExternalLink size={12} /> Ver loja
          </Link>
        </div>
      </div>

      {/* Stats row */}
      {loading && !stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-3.5 h-16 animate-pulse">
              <div className="h-full bg-gray-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-3.5 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.bg}`}>
                  <Icon size={16} className={s.fg} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-black text-gray-900 leading-none">{s.value}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 truncate">{s.label} · {s.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Status mini-bars */}
      {stats && (
        <div className="grid grid-cols-4 gap-2">
          {(["pending","confirmed","delivered","cancelled"] as const).map(s => {
            const cfg = STATUS[s];
            const count = stats.byStatus[s] || 0;
            return (
              <div key={s} className={`rounded-xl px-3 py-2 ${cfg.cls}`}>
                <p className="text-lg font-black leading-none">{count}</p>
                <p className="text-[10px] mt-0.5 opacity-70">{cfg.label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Sales chart */}
      {!loading && allOrders.length > 0 && (
        <SalesChart orders={allOrders} />
      )}

      {/* Two columns */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent orders */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-gray-700">Encomendas recentes</p>
              {newCount > 0 && (
                <span className="bg-red-500 text-white text-[9px] font-black min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1">
                  {newCount} nova{newCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <Link href="/admin/encomendas" className="text-[10px] font-semibold text-blue-600 flex items-center gap-1 hover:underline">
              Ver todas <ArrowUpRight size={10} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {orders.length === 0 && !loading && (
              <div className="py-8 text-center text-gray-400">
                <ShoppingCart size={22} className="mx-auto mb-2 opacity-20" />
                <p className="text-xs">Sem encomendas ainda</p>
              </div>
            )}
            {orders.map((o) => {
              const s = STATUS[o.status] || STATUS.pending;
              return (
                <div key={o.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{o.customer}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{o.id} · {fmtDate(o.createdAt)}</p>
                  </div>
                  <p className="text-xs font-bold text-gray-900 flex-shrink-0">{o.total.toLocaleString()} MT</p>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${s.cls}`}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent products + quick nav */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
              <p className="text-xs font-bold text-gray-700">Produtos recentes</p>
              <Link href="/admin/produtos" className="text-[10px] font-semibold text-blue-600 flex items-center gap-1 hover:underline">
                Ver todos <ArrowUpRight size={10} />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {products.length === 0 && !loading && (
                <div className="py-6 text-center text-gray-400">
                  <Package size={22} className="mx-auto mb-2 opacity-20" />
                  <p className="text-xs">Sem produtos ainda</p>
                </div>
              )}
              {products.map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 px-4 py-2">
                  <img src={p.image} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{p.name}</p>
                    <p className="text-[10px] text-gray-400">{p.category}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold text-gray-900">{p.price.toLocaleString()} MT</p>
                    <span className={`text-[9px] font-semibold ${p.inStock ? "text-green-600" : "text-red-500"}`}>
                      {p.inStock ? "● stock" : "● esgotado"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick nav tiles */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { to: "/admin/produtos",       label: "Produtos",         icon: Package,      bg: "bg-gray-900 text-white",    badge: 0 },
              { to: "/admin/encomendas",     label: "Encomendas",       icon: ShoppingCart, bg: "bg-blue-600 text-white",    badge: newCount },
              { to: "/admin/personalizados", label: "Personalizados",   icon: Scissors,     bg: "bg-emerald-600 text-white", badge: newCustomCount },
              { to: "/admin/personalizacao", label: "Aparência",        icon: Palette,      bg: "bg-blue-700 text-white",    badge: 0 },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <Link key={t.to} href={t.to}
                  className={`${t.bg} rounded-xl p-3 flex flex-col items-center gap-1.5 hover:opacity-90 transition-opacity relative`}
                >
                  <Icon size={15} strokeWidth={2} />
                  <span className="text-[9px] font-bold text-center leading-tight">{t.label}</span>
                  {t.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black min-w-[14px] h-[14px] flex items-center justify-center rounded-full px-0.5">
                      {t.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
