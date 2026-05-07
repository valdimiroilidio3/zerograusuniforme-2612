import { useState, useEffect } from "react";
import { Search, MessageCircle, CheckCircle, Clock, XCircle, Eye, X, Phone, Plus, RefreshCw, Loader2, Trash2, Download, Calendar } from "lucide-react";
import { ordersApi, type Order, type OrderStatus } from "@/lib/api";
import { toast } from "sonner";

// ── CSV export ────────────────────────────────────────────────────────────
function exportCSV(orders: Order[]) {
  const rows = [
    ["ID","Cliente","Email","Telefone","Morada","Total (MT)","Pagamento","Estado","Data","Artigos"],
    ...orders.map(o => [
      o.id, o.customer, o.email, o.phone, o.address,
      o.total, o.payment, o.status, o.createdAt.slice(0,10),
      (o.products || []).join(" | "),
    ]),
  ];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = `encomendas-${new Date().toISOString().slice(0,10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

// ── Date filter presets ───────────────────────────────────────────────────
type DatePreset = "todos" | "hoje" | "semana" | "mes";
function applyDateFilter(orders: Order[], preset: DatePreset): Order[] {
  if (preset === "todos") return orders;
  const now  = new Date();
  const start = new Date(now);
  if (preset === "hoje")   { start.setHours(0,0,0,0); }
  if (preset === "semana") { start.setDate(now.getDate() - 7); }
  if (preset === "mes")    { start.setDate(now.getDate() - 30); }
  return orders.filter(o => new Date(o.createdAt) >= start);
}

const STATUS: Record<OrderStatus, { label: string; cls: string; icon: React.ElementType }> = {
  pending:   { label: "Pendente",   cls: "bg-amber-50 text-amber-700 border-amber-200",  icon: Clock },
  confirmed: { label: "Confirmado", cls: "bg-blue-50 text-blue-700 border-blue-200",     icon: CheckCircle },
  delivered: { label: "Entregue",   cls: "bg-green-50 text-green-700 border-green-200",  icon: CheckCircle },
  cancelled: { label: "Cancelado",  cls: "bg-red-50 text-red-600 border-red-200",        icon: XCircle },
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "2-digit" });
}

const EMPTY_ORDER = {
  customer: "", phone: "", email: "", address: "",
  products: [""], total: 0, payment: "M-Pesa", notes: "", status: "pending" as OrderStatus,
};

export default function AdminOrders() {
  const [orders, setOrders]       = useState<Order[]>([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatus] = useState("todos");
  const [dateFilter, setDateFilter] = useState<DatePreset>("todos");
  const [detail, setDetail]       = useState<Order | null>(null);
  const [showNew, setShowNew]     = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;
  const [newForm, setNewForm]     = useState(EMPTY_ORDER);

  const load = async () => {
    setLoading(true);
    try {
      const rows = await ordersApi.list();
      setOrders(rows);
    } catch {
      toast.error("Erro ao carregar encomendas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = applyDateFilter(orders, dateFilter).filter((o) => {
    const q = search.toLowerCase();
    return (
      (!q || o.customer.toLowerCase().includes(q) || o.id.toLowerCase().includes(q)) &&
      (statusFilter === "todos" || o.status === statusFilter)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeStatus = async (id: string, s: OrderStatus) => {
    try {
      await ordersApi.update(id, { status: s });
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: s } : o));
      if (detail?.id === id) setDetail((d) => d ? { ...d, status: s } : null);
      toast.success("Estado actualizado");
    } catch {
      toast.error("Erro ao actualizar");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar encomenda?")) return;
    try {
      await ordersApi.delete(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
      if (detail?.id === id) setDetail(null);
      toast.success("Encomenda eliminada");
    } catch {
      toast.error("Erro ao eliminar");
    }
  };

  const handleCreate = async () => {
    if (!newForm.customer.trim()) { toast.error("Nome do cliente obrigatório"); return; }
    setSaving(true);
    try {
      await ordersApi.create({
        ...newForm,
        products: newForm.products.filter(Boolean),
        createdAt: new Date().toISOString(),
      });
      setShowNew(false);
      setNewForm(EMPTY_ORDER);
      await load();
      toast.success("Encomenda criada");
    } catch {
      toast.error("Erro ao criar encomenda");
    } finally {
      setSaving(false);
    }
  };

  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-3 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Encomendas</h1>
          <p className="text-xs text-gray-400">{orders.length} encomendas · {revenue.toLocaleString()} MT receita</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-400 hover:text-gray-700">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => exportCSV(filtered)}
            title="Exportar CSV"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 border border-gray-200 bg-white hover:bg-gray-50"
          >
            <Download size={12} /> CSV
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-gray-900 hover:bg-gray-800"
          >
            <Plus size={13} /> Nova Encomenda
          </button>
        </div>
      </div>

      {/* Date filter */}
      <div className="flex items-center gap-1.5">
        <Calendar size={12} className="text-gray-400 flex-shrink-0" />
        {(["todos","hoje","semana","mes"] as DatePreset[]).map((p) => {
          const labels: Record<DatePreset, string> = { todos: "Todos", hoje: "Hoje", semana: "7 dias", mes: "30 dias" };
          return (
            <button
              key={p}
              onClick={() => { setDateFilter(p); setPage(1); }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                dateFilter === p ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {labels[p]}
            </button>
          );
        })}
        <span className="ml-auto text-[10px] text-gray-400 font-medium">{filtered.length} resultado{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {(["pending","confirmed","delivered","cancelled"] as OrderStatus[]).map((s) => {
          const cfg = STATUS[s];
          const Icon = cfg.icon;
          const count = orders.filter((o) => o.status === s).length;
          return (
            <button
              key={s}
              onClick={() => { setStatus(statusFilter === s ? "todos" : s); setPage(1); }}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all text-left ${
                statusFilter === s ? cfg.cls : "bg-white border-gray-100 hover:border-gray-200"
              }`}
            >
              <Icon size={13} className={statusFilter === s ? "" : "text-gray-400"} />
              <div>
                <p className="text-sm font-black leading-none text-gray-900">{count}</p>
                <p className="text-[9px] text-gray-400 mt-0.5">{cfg.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Pesquisar por cliente ou ID..."
          className="w-full h-8 pl-8 pr-3 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-gray-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin text-gray-300" />
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  {["ID","Cliente","Total","Data","Pagamento","Estado",""].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 py-2 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((o) => {
                  const cfg = STATUS[o.status] || STATUS.pending;
                  const Icon = cfg.icon;
                  return (
                    <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors group">
                      <td className="px-3 py-2">
                        <span className="text-[10px] font-mono font-bold text-gray-500">{o.id}</span>
                      </td>
                      <td className="px-3 py-2">
                        <p className="text-xs font-semibold text-gray-800 whitespace-nowrap">{o.customer}</p>
                        {o.email && <p className="text-[10px] text-gray-400">{o.email}</p>}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="text-xs font-bold text-gray-900">{o.total.toLocaleString()} MT</span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="text-[10px] text-gray-400">{fmtDate(o.createdAt)}</span>
                      </td>
                      <td className="px-3 py-2">
                        <span className="text-[10px] font-medium text-gray-500 whitespace-nowrap">{o.payment}</span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.cls}`}>
                          <Icon size={9} />{cfg.label}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setDetail(o)} className="w-6 h-6 rounded-md hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700">
                            <Eye size={11} />
                          </button>
                          {o.phone && (
                            <a
                              href={`https://wa.me/${o.phone.replace(/\D/g,'')}?text=${encodeURIComponent(`Olá ${o.customer.split(" ")[0]}! Encomenda ${o.id}.`)}`}
                              className="w-6 h-6 rounded-md hover:bg-green-50 flex items-center justify-center text-gray-400 hover:text-green-600"
                              target="_blank" rel="noopener noreferrer"
                            >
                              <MessageCircle size={11} />
                            </a>
                          )}
                          <button onClick={() => handleDelete(o.id)} className="w-6 h-6 rounded-md hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500">
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-10 text-center text-gray-400">
                <p className="text-xs">Nenhuma encomenda encontrada</p>
              </div>
            )}
          </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
              <p className="text-[11px] text-gray-400">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-7 h-7 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 disabled:opacity-30 hover:bg-gray-50"
                >‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
                  .reduce<(number | "…")[]>((acc, n, i, arr) => {
                    if (i > 0 && typeof arr[i-1] === 'number' && (n as number) - (arr[i-1] as number) > 1) acc.push("…");
                    acc.push(n); return acc;
                  }, [])
                  .map((n, i) => n === "…"
                    ? <span key={`e${i}`} className="w-7 text-center text-xs text-gray-300">…</span>
                    : <button key={n} onClick={() => setPage(n as number)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${page === n ? "bg-gray-900 text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                      >{n}</button>
                  )}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-7 h-7 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 disabled:opacity-30 hover:bg-gray-50"
                >›</button>
              </div>
            </div>
          )}
          </>
        )}
      </div>

      {/* ── DETAIL DRAWER ─────────────────────────────────────────── */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div
            className="bg-white w-full max-w-sm h-full overflow-y-auto shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "slideInRight 0.2s cubic-bezier(0.16,1,0.3,1)" }}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 sticky top-0 bg-white">
              <div>
                <p className="text-sm font-black text-gray-900">{detail.id}</p>
                <p className="text-[10px] text-gray-400">{fmtDate(detail.createdAt)}</p>
              </div>
              <button onClick={() => setDetail(null)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 px-5 py-4 space-y-4">
              {/* Client */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Cliente</p>
                <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Nome</span>
                    <span className="font-semibold text-gray-900">{detail.customer}</span>
                  </div>
                  {detail.email && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Email</span>
                      <span className="font-semibold text-gray-900">{detail.email}</span>
                    </div>
                  )}
                  {detail.phone && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Telefone</span>
                      <a href={`tel:${detail.phone}`} className="font-semibold text-blue-600 flex items-center gap-1">
                        <Phone size={10} /> {detail.phone}
                      </a>
                    </div>
                  )}
                  {detail.address && (
                    <div className="flex justify-between text-xs gap-4">
                      <span className="text-gray-500 flex-shrink-0">Morada</span>
                      <span className="font-semibold text-gray-900 text-right">{detail.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Products */}
              {detail.products?.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Artigos</p>
                  <div className="space-y-1.5">
                    {detail.products.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                        <span className="text-xs text-gray-700 flex-1">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Resumo</p>
                <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Total</span>
                    <span className="font-black text-gray-900 text-sm">{detail.total.toLocaleString()} MT</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Pagamento</span>
                    <span className="font-semibold text-gray-900">{detail.payment}</span>
                  </div>
                </div>
              </div>

              {/* Status update */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Actualizar Estado</p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.entries(STATUS) as [OrderStatus, typeof STATUS[OrderStatus]][]).map(([key, cfg]) => {
                    const Icon = cfg.icon;
                    const isActive = detail.status === key;
                    return (
                      <button
                        key={key}
                        onClick={() => changeStatus(detail.id, key)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${
                          isActive ? `${cfg.cls} border-current` : "bg-white border-gray-100 text-gray-600 hover:border-gray-200"
                        }`}
                      >
                        <Icon size={12} />
                        {cfg.label}
                        {isActive && <CheckCircle size={10} className="ml-auto" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {detail.phone && (
              <div className="px-5 py-4 border-t border-gray-100">
                <a
                  href={`https://wa.me/${detail.phone.replace(/\D/g,'')}?text=${encodeURIComponent(`Olá ${detail.customer.split(" ")[0]}! A sua encomenda ${detail.id} está ${STATUS[detail.status]?.label?.toLowerCase()}.`)}`}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm text-white"
                  style={{ background: "#25D366" }}
                  target="_blank" rel="noopener noreferrer"
                >
                  <MessageCircle size={15} /> Contactar via WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── NOVA ENCOMENDA MODAL ───────────────────────────────────── */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <p className="text-sm font-black text-gray-900">Nova Encomenda</p>
              <button onClick={() => setShowNew(false)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
                <X size={14} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-3">
              {[
                { k: "customer", label: "Nome do cliente *", placeholder: "Maria Silva" },
                { k: "phone",    label: "Telefone", placeholder: "+258 84 XXX XXXX" },
                { k: "email",    label: "Email", placeholder: "cliente@email.com" },
                { k: "address",  label: "Morada", placeholder: "Av. Eduardo Mondlane, Maputo" },
              ].map(({ k, label, placeholder }) => (
                <div key={k}>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{label}</label>
                  <input
                    value={(newForm as any)[k]}
                    onChange={(e) => setNewForm(f => ({ ...f, [k]: e.target.value }))}
                    className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                    placeholder={placeholder}
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Total (MT)</label>
                  <input
                    type="number"
                    value={newForm.total || ""}
                    onChange={(e) => setNewForm(f => ({ ...f, total: Number(e.target.value) }))}
                    className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                    placeholder="1500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Pagamento</label>
                  <select
                    value={newForm.payment}
                    onChange={(e) => setNewForm(f => ({ ...f, payment: e.target.value }))}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none"
                  >
                    {["M-Pesa","e-Mola","Transferência","Na entrega","Cartão"].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Artigos (um por linha)</label>
                <textarea
                  value={newForm.products.join("\n")}
                  onChange={(e) => setNewForm(f => ({ ...f, products: e.target.value.split("\n") }))}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400 resize-none"
                  placeholder={"Camisa Escolar x2\nCalças Escolares x1"}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Estado</label>
                <select
                  value={newForm.status}
                  onChange={(e) => setNewForm(f => ({ ...f, status: e.target.value as OrderStatus }))}
                  className="w-full h-9 px-2.5 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none"
                >
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 px-5 py-3.5 border-t border-gray-100">
              <button
                onClick={handleCreate}
                disabled={saving}
                className="flex-1 h-9 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {saving && <Loader2 size={12} className="animate-spin" />}
                Criar Encomenda
              </button>
              <button onClick={() => setShowNew(false)} className="px-4 h-9 rounded-lg border border-gray-200 text-gray-600 text-xs font-semibold">
                Cancelar
              </button>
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
