import { useState } from "react";
import { Search, Package, Truck, CheckCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { orderTrackingApi, type TrackedOrder } from "@/lib/api";
import { usePageTitle } from "@/lib/useSEO";

type OrderStatus = "pendente" | "processando" | "enviado" | "entregue" | "cancelado";

interface OrderStep {
  label: string;
  date?: string;
  done: boolean;
  active: boolean;
}

interface OrderInfo {
  id: string;
  status: OrderStatus;
  items: { name: string; qty: number; color: string; size: string }[];
  estimatedDelivery?: string;
  carrier?: string;
  trackingCode?: string;
  steps: OrderStep[];
}

// Convert tracked order from API to OrderInfo for UI
function convertTrackedOrder(tracked: TrackedOrder): OrderInfo {
  const statusMap: Record<string, OrderStatus> = {
    pending: "pendente",
    confirmed: "processando",
    shipped: "enviado",
    delivered: "entregue",
    cancelled: "cancelado",
  };

  const items = tracked.products.map((p: any) => ({
    name: typeof p === "string" ? p : p.name || "Produto",
    qty: 1,
    color: typeof p === "object" ? p.color || "—" : "—",
    size: typeof p === "object" ? p.size || "—" : "—",
  }));

  const status = statusMap[tracked.status as keyof typeof statusMap] || "pendente";
  
  const createdDate = new Date(tracked.createdAt);
  const createdStr = createdDate.toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" });
  
  const steps: OrderStep[] = [
    { label: "Encomenda recebida", date: createdStr, done: true, active: status === "pendente" },
    { label: "Em processamento", date: status === "processando" || status === "enviado" || status === "entregue" ? undefined : undefined, done: ["processando", "enviado", "entregue"].includes(status), active: status === "processando" },
    { label: "Enviada", date: status === "enviado" || status === "entregue" ? undefined : undefined, done: ["enviado", "entregue"].includes(status), active: status === "enviado" },
    { label: "Entregue", date: status === "entregue" ? new Date().toLocaleDateString("pt-PT") : undefined, done: status === "entregue", active: status === "entregue" },
  ];

  return {
    id: tracked.id,
    status,
    items,
    carrier: "CTT Moçambique",
    steps,
  };
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  pendente: { label: "Pendente", color: "text-yellow-700", bg: "bg-yellow-50", icon: Clock },
  processando: { label: "Em processamento", color: "text-blue-700", bg: "bg-blue-50", icon: Package },
  enviado: { label: "A caminho", color: "text-blue-700", bg: "bg-blue-50", icon: Truck },
  entregue: { label: "Entregue", color: "text-green-700", bg: "bg-green-50", icon: CheckCircle },
  cancelado: { label: "Cancelado", color: "text-red-700", bg: "bg-red-50", icon: AlertCircle },
};

export default function Rastrear() {
  usePageTitle("Rastrear Encomenda");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<OrderInfo | null | "not-found">(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const tracked = await orderTrackingApi.get(code.trim().toUpperCase());
      const orderInfo = convertTrackedOrder(tracked);
      setResult(orderInfo);
    } catch {
      setResult("not-found");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      {/* Header */}
      <div className="bg-white px-4 pt-6 pb-5 border-b border-[#EBEBEB]">
        <h1 className="text-xl font-bold text-black mb-1">Rastrear Encomenda</h1>
        <p className="text-sm text-gray-500">Insere a tua senha de rastreio para ver o estado da encomenda</p>
      </div>

      <div className="px-4 pt-6">
        {/* Search form */}
        <form onSubmit={handleSearch}>
          <div className="flex gap-2">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: ZG-001"
              className="flex-1 h-12 px-4 rounded-xl border border-[#EBEBEB] bg-white text-sm font-medium focus:outline-none focus:border-black transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="h-12 w-12 flex items-center justify-center rounded-xl bg-black text-white disabled:opacity-40 transition-opacity"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search size={18} />
              )}
            </button>
          </div>
        </form>

        {/* Info hint */}
        {result === null && (
          <div className="mt-4 rounded-xl bg-white border border-[#EBEBEB] p-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              A tua senha de rastreio foi enviada por email quando fizeste a encomenda.<br />
              Formato: <span className="font-semibold text-black">ZG-XXXXX</span>
            </p>
          </div>
        )}

        {/* Not found */}
        {result === "not-found" && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-100 p-4 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700">Encomenda não encontrada</p>
              <p className="text-xs text-red-500 mt-0.5">Verifica a senha e tenta novamente.</p>
            </div>
          </div>
        )}

        {/* Result */}
        {result && result !== "not-found" && (() => {
          const cfg = STATUS_CONFIG[result.status];
          const StatusIcon = cfg.icon;

          return (
            <div className="mt-4 space-y-3">
              {/* Status badge */}
              <div className={`rounded-xl ${cfg.bg} border border-[${cfg.color}]/20 p-4 flex items-center gap-3`}>
                <StatusIcon size={22} className={cfg.color} />
                <div>
                  <p className="text-xs text-gray-500 font-medium">Estado da encomenda {result.id}</p>
                  <p className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</p>
                </div>
              </div>

              {/* Tracking steps */}
              <div className="bg-white rounded-xl border border-[#EBEBEB] p-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Progresso</p>
                <div className="space-y-0">
                  {result.steps.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      {/* Timeline dot + line */}
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full mt-0.5 shrink-0 ${
                          step.active ? "bg-[#1D4ED8]" :
                          step.done ? "bg-black" :
                          "bg-gray-200"
                        }`} />
                        {i < result.steps.length - 1 && (
                          <div className={`w-0.5 flex-1 my-1 ${step.done ? "bg-black" : "bg-gray-200"}`} style={{ minHeight: 20 }} />
                        )}
                      </div>
                      {/* Step info */}
                      <div className="pb-4">
                        <p className={`text-sm font-semibold ${step.done ? "text-black" : "text-gray-300"}`}>
                          {step.label}
                        </p>
                        {step.date && (
                          <p className="text-xs text-gray-400 mt-0.5">{step.date}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery info */}
              {(result.estimatedDelivery || result.carrier) && (
                <div className="bg-white rounded-xl border border-[#EBEBEB] p-4 space-y-2">
                  {result.estimatedDelivery && result.status !== "entregue" && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Entrega estimada</span>
                      <span className="font-semibold text-black">{result.estimatedDelivery}</span>
                    </div>
                  )}
                  {result.carrier && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Transportadora</span>
                      <span className="font-semibold text-black">{result.carrier}</span>
                    </div>
                  )}
                  {result.trackingCode && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Nº de seguimento</span>
                      <span className="font-semibold text-black font-mono text-xs">{result.trackingCode}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Items */}
              <div className="bg-white rounded-xl border border-[#EBEBEB] p-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Artigos</p>
                <div className="space-y-2">
                  {result.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-black font-medium">{item.name}</span>
                      <span className="text-gray-400 text-xs">{item.qty}× · {item.color} · {item.size}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
