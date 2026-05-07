import { useState, useEffect } from "react";
import { Search, RefreshCw, Loader2, X, MessageCircle, ImageIcon, Scissors, Layers, Building2, Users } from "lucide-react";
import { customOrdersApi, type ApiCustomOrder } from "@/lib/api";
import { toast } from "sonner";

const STATUS_META: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Aguarda análise", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  reviewing: { label: "Em análise",      cls: "bg-blue-50 text-blue-700 border-blue-200" },
  approved:  { label: "Aprovado",        cls: "bg-green-50 text-green-700 border-green-200" },
  done:      { label: "Concluído",       cls: "bg-gray-100 text-gray-600 border-gray-200" },
  cancelled: { label: "Cancelado",       cls: "bg-red-50 text-red-600 border-red-200" },
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  bordado:        Scissors,
  estampagem:     Layers,
  institucional:  Building2,
  massa:          Users,
};

const TYPE_LABELS: Record<string, string> = {
  bordado:        "Bordado",
  estampagem:     "Estampagem",
  institucional:  "Institucional",
  massa:          "Pedido em Massa",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "2-digit" });
}

export default function AdminCustomOrders() {
  const [orders, setOrders]     = useState<ApiCustomOrder[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [statusF, setStatusF]   = useState("todos");
  const [typeF, setTypeF]       = useState("todos");
  const [detail, setDetail]     = useState<ApiCustomOrder | null>(null);
  const [saving, setSaving]     = useState(false);
  const [imgView, setImgView]   = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await customOrdersApi.list();
      setOrders(data);
    } catch {
      toast.error("Erro ao carregar pedidos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    setSaving(true);
    try {
      await customOrdersApi.update(id, { status });
      setOrders(o => o.map(x => x.id === id ? { ...x, status } : x));
      if (detail?.id === id) setDetail(d => d ? { ...d, status } : d);
      toast.success("Estado atualizado");
    } catch {
      toast.error("Erro ao atualizar");
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes(id: string, notes: string) {
    try {
      await customOrdersApi.update(id, { notes });
      setOrders(o => o.map(x => x.id === id ? { ...x, notes } : x));
      toast.success("Notas guardadas");
    } catch {
      toast.error("Erro ao guardar notas");
    }
  }

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    const matchQ = !q || o.name.toLowerCase().includes(q) || o.institution.toLowerCase().includes(q) || o.phone.includes(q);
    const matchS = statusF === "todos" || o.status === statusF;
    const matchT = typeF === "todos" || o.type === typeF;
    return matchQ && matchS && matchT;
  });

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-black flex items-center gap-2">
            Pedidos Personalizados
            {orders.filter(o => o.status === "pending").length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                {orders.filter(o => o.status === "pending").length} pendente{orders.filter(o => o.status === "pending").length !== 1 ? "s" : ""}
              </span>
            )}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Bordados, estampagens e pedidos institucionais · {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={load} className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[160px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Pesquisar..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
          />
        </div>
        <select
          value={statusF}
          onChange={e => setStatusF(e.target.value)}
          className="h-9 px-3 rounded-lg border border-gray-200 text-xs bg-white focus:outline-none"
        >
          <option value="todos">Todos os estados</option>
          {Object.entries(STATUS_META).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select
          value={typeF}
          onChange={e => setTypeF(e.target.value)}
          className="h-9 px-3 rounded-lg border border-gray-200 text-xs bg-white focus:outline-none"
        >
          <option value="todos">Todos os tipos</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Counts */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {Object.entries(STATUS_META).map(([k, v]) => {
          const count = orders.filter(o => o.status === k).length;
          if (!count) return null;
          return (
            <button
              key={k}
              onClick={() => setStatusF(statusF === k ? "todos" : k)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${v.cls} ${statusF === k ? "ring-2 ring-offset-1 ring-gray-400" : ""}`}
            >
              {v.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-gray-300" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Scissors size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(order => {
            const Icon = TYPE_ICONS[order.type] || Scissors;
            const sm = STATUS_META[order.status] || STATUS_META.pending;
            return (
              <div
                key={order.id}
                onClick={() => setDetail(order)}
                className="bg-white rounded-xl border border-gray-100 p-3.5 cursor-pointer hover:border-gray-300 transition-colors flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-black truncate">{order.name}</p>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${sm.cls}`}>
                      {sm.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">
                    {TYPE_LABELS[order.type] || order.type}
                    {order.institution ? ` · ${order.institution}` : ""}
                    {` · ${order.quantity} peça(s)`}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[10px] text-gray-400">{fmtDate(order.createdAt)}</p>
                  {order.images.length > 0 && (
                    <p className="text-[10px] text-blue-500 flex items-center gap-0.5 justify-end mt-0.5">
                      <ImageIcon size={10} />{order.images.length}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── DETAIL DRAWER ─────────────────────────────────────────── */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4" onClick={() => setDetail(null)}>
          <div
            className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <p className="text-sm font-black">{detail.name}</p>
                <p className="text-[11px] text-gray-400">{TYPE_LABELS[detail.type] || detail.type} · {fmtDate(detail.createdAt)}</p>
              </div>
              <button onClick={() => setDetail(null)} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
                <X size={14} />
              </button>
            </div>

            <div className="px-5 py-4 space-y-5">
              {/* Status selector */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Estado</p>
                <div className="flex gap-1.5 flex-wrap">
                  {Object.entries(STATUS_META).map(([k, v]) => (
                    <button
                      key={k}
                      disabled={saving}
                      onClick={() => updateStatus(detail.id, k)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                        detail.status === k
                          ? v.cls + " ring-2 ring-offset-1 ring-gray-300"
                          : "border-gray-200 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info grid */}
              <div className="rounded-xl border border-gray-100 divide-y divide-gray-50">
                {[
                  { label: "Contacto", value: detail.phone },
                  detail.email ? { label: "Email", value: detail.email } : null,
                  detail.institution ? { label: "Instituição", value: detail.institution } : null,
                  { label: "Quantidade", value: `${detail.quantity} peça(s)` },
                  { label: "Ref.", value: detail.id },
                ].filter(Boolean).map(row => (
                  <div key={row!.label} className="flex items-start justify-between px-3 py-2.5">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{row!.label}</span>
                    <span className="text-xs font-semibold text-gray-700 text-right max-w-[60%]">{row!.value}</span>
                  </div>
                ))}
              </div>

              {/* Description */}
              {detail.description && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Descrição</p>
                  <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3">{detail.description}</p>
                </div>
              )}

              {/* Images */}
              {detail.images.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Imagens de referência ({detail.images.length})
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {detail.images.map((url, i) => (
                      <button key={i} onClick={() => setImgView(url)} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                        <img src={url} alt="" className="w-full h-full object-cover hover:opacity-80 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Notas internas</p>
                <textarea
                  defaultValue={detail.notes || ""}
                  rows={3}
                  placeholder="Adicionar notas..."
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-gray-400 resize-none"
                  onBlur={e => saveNotes(detail.id, e.target.value)}
                />
              </div>

              {/* WhatsApp */}
              {detail.phone && (
                <a
                  href={`https://wa.me/${detail.phone.replace(/\D/g,"")}?text=${encodeURIComponent(`Olá ${detail.name}! Recebemos o vosso pedido de ${TYPE_LABELS[detail.type] || detail.type} (Ref: ${detail.id}). Vamos entrar em contacto para confirmar os detalhes.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#25D366] text-white text-sm font-bold"
                >
                  <MessageCircle size={16} />
                  Contactar via WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── IMAGE LIGHTBOX ────────────────────────────────────────── */}
      {imgView && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4" onClick={() => setImgView(null)}>
          <img src={imgView} alt="" className="max-w-full max-h-full rounded-2xl object-contain" />
          <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center" onClick={() => setImgView(null)}>
            <X size={18} className="text-white" />
          </button>
        </div>
      )}
    </div>
  );
}
