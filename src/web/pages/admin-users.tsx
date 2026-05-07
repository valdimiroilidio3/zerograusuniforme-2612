import { useState, useEffect } from "react";
import { Search, Users, Mail, Phone, MapPin, RefreshCw, Loader2, ShoppingCart, TrendingUp, X, User } from "lucide-react";
import { usersApi, type ApiUser } from "@/lib/api";
import { toast } from "sonner";

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "2-digit" });
}

function Avatar({ name, email }: { name: string; email: string }) {
  const initials = name
    ? name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase()
    : email[0].toUpperCase();
  const colors = ["bg-blue-500","bg-emerald-500","bg-purple-500","bg-rose-500","bg-amber-500","bg-cyan-500"];
  const color = colors[email.charCodeAt(0) % colors.length];
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${color} text-white text-xs font-black`}>
      {initials}
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers]     = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [detail, setDetail]   = useState<ApiUser | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const rows = await usersApi.list();
      setUsers(rows);
    } catch {
      toast.error("Erro ao carregar utilizadores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return !q || u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q);
  });

  const totalRevenue = users.reduce((s, u) => s + u.totalSpent, 0);
  const totalOrders  = users.reduce((s, u) => s + u.totalOrders, 0);

  return (
    <div className="space-y-3 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Utilizadores</h1>
          <p className="text-xs text-gray-400">{users.length} clientes registados por email</p>
        </div>
        <button onClick={load} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-400 hover:text-gray-700">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total clientes", value: users.length,                          icon: Users,       bg: "bg-blue-600" },
          { label: "Encomendas",     value: totalOrders,                            icon: ShoppingCart,bg: "bg-gray-900" },
          { label: "Receita total",  value: `${(totalRevenue/1000).toFixed(1)}k MT`, icon: TrendingUp,  bg: "bg-emerald-600" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-3.5 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.bg}`}>
                <Icon size={16} className="text-white" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-black text-gray-900 leading-none">{s.value}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar por nome ou email..."
          className="w-full h-8 pl-8 pr-3 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-gray-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin text-gray-300" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <Users size={32} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm font-semibold">Nenhum utilizador encontrado</p>
            <p className="text-xs mt-1">Os clientes aparecem aqui quando fazem login com email na loja</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  {["Utilizador","Email","Encomendas","Gasto","Último login","Desde",""].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 py-2 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors group">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.name} email={u.email} />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate max-w-[140px]">
                            {u.name || <span className="text-gray-400 italic">Sem nome</span>}
                          </p>
                          {u.phone && <p className="text-[10px] text-gray-400">{u.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <span className="text-[10px] text-gray-600 font-mono">{u.email}</span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={`text-xs font-bold ${u.totalOrders > 0 ? "text-gray-900" : "text-gray-300"}`}>{u.totalOrders}</span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className={`text-xs font-bold ${u.totalSpent > 0 ? "text-gray-900" : "text-gray-300"}`}>
                        {u.totalSpent > 0 ? `${u.totalSpent.toLocaleString()} MT` : "—"}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="text-[10px] text-gray-400">{fmtDate(u.lastLogin)}</span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="text-[10px] text-gray-400">{fmtDate(u.createdAt)}</span>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => setDetail(u)}
                        className="w-6 h-6 rounded-md hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <User size={11} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── DETAIL DRAWER ─────────────────────────────────────────── */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div
            className="bg-white w-full max-w-xs h-full overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "slideInRight 0.2s cubic-bezier(0.16,1,0.3,1)" }}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 sticky top-0 bg-white">
              <p className="text-sm font-black text-gray-900">Perfil</p>
              <button onClick={() => setDetail(null)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
                <X size={14} />
              </button>
            </div>
            <div className="px-5 py-5 space-y-4">
              {/* Avatar + name */}
              <div className="flex flex-col items-center text-center gap-2">
                <Avatar name={detail.name} email={detail.email} />
                <div>
                  <p className="text-sm font-black text-gray-900">{detail.name || "Utilizador"}</p>
                  <p className="text-xs text-gray-400">{detail.email}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xl font-black text-gray-900">{detail.totalOrders}</p>
                  <p className="text-[10px] text-gray-400">encomendas</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-black text-gray-900">{detail.totalSpent > 0 ? `${(detail.totalSpent/1000).toFixed(1)}k` : "0"}</p>
                  <p className="text-[10px] text-gray-400">MT gastos</p>
                </div>
              </div>

              {/* Info */}
              <div className="space-y-2">
                {detail.phone && (
                  <a href={`tel:${detail.phone}`} className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-100">
                    <Phone size={13} className="text-gray-400" />
                    {detail.phone}
                  </a>
                )}
                {detail.address && (
                  <div className="flex items-start gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5 text-xs font-medium text-gray-700">
                    <MapPin size={13} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    {detail.address}
                  </div>
                )}
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5 text-xs font-medium text-gray-700">
                  <Mail size={13} className="text-gray-400" />
                  {detail.email}
                </div>
              </div>

              <div className="text-[10px] text-gray-400 space-y-0.5">
                <p>Registado: {fmtDate(detail.createdAt)}</p>
                <p>Último login: {fmtDate(detail.lastLogin)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
}
