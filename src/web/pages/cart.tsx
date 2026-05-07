import { useState } from "react";
import { Link } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, MessageCircle, ChevronRight, Check } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { getProductImage } from "@/lib/data";
import { ordersApi, checkoutApi } from "@/lib/api";
import { waUrl } from "@/lib/settings";
import { toast } from "sonner";
import { usePageTitle } from "@/lib/useSEO";

const PAYMENT_METHODS = [
  { id: "mpesa",     label: "M-Pesa",              emoji: "📱" },
  { id: "emola",     label: "e-Mola",              emoji: "💳" },
  { id: "bank",      label: "Transferência Bancária", emoji: "🏦" },
  { id: "delivery",  label: "Pagamento na Entrega", emoji: "🚪" },
];

export default function Cart() {
  usePageTitle("Carrinho");
  const { items, removeItem, updateQty, clearCart, subtotal } = useCartStore();
  const [step, setStep] = useState<"cart" | "checkout" | "done">("cart");
  const [form, setForm] = useState({ name: "", phone: "", address: "", payment: "" });
  const [loading, setLoading] = useState(false);

  const shipping = subtotal() > 2000 ? 0 : 150;
  const total = subtotal() + shipping;

  if (items.length === 0 && step !== "done") {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-5 px-6 page-enter">
        <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center">
          <ShoppingBag size={34} strokeWidth={1.5} className="text-gray-300" />
        </div>
        <div className="text-center">
          <p className="font-black text-lg mb-1">Carrinho vazio</p>
          <p className="text-sm text-gray-400">Adicione produtos para continuar</p>
        </div>
        <Link href="/produtos">
          <button className="flex items-center gap-2 px-6 py-3.5 bg-black text-white text-sm font-black rounded-2xl">
            VER PRODUTOS <ArrowRight size={15} />
          </button>
        </Link>
      </div>
    );
  }

  // ── DONE ──────────────────────────────────────────────────────────
  if (step === "done") {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-5 px-6 page-enter">
        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
          <Check size={36} className="text-green-600" strokeWidth={2.5} />
        </div>
        <div className="text-center">
          <p className="font-black text-xl mb-2">Encomenda enviada!</p>
          <p className="text-sm text-gray-500 leading-relaxed">
            Recebemos o teu pedido.<br />Entraremos em contacto em breve<br />via WhatsApp para confirmar.
          </p>
        </div>
        <a
          href={waUrl()}
          className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm text-white"
          style={{ background: "#25D366" }}
          target="_blank" rel="noopener noreferrer"
        >
          <MessageCircle size={16} /> CONFIRMAR NO WHATSAPP
        </a>
        <Link href="/produtos" className="text-sm font-bold text-gray-400 underline">
          Continuar a comprar
        </Link>
      </div>
    );
  }

  // ── CHECKOUT FORM ─────────────────────────────────────────────────
  if (step === "checkout") {
    const isValid = form.name && form.phone && form.address && form.payment;

    const handleSubmit = async () => {
      if (!isValid) { toast.error("Preenche todos os campos"); return; }
      setLoading(true);

      const payLabel = PAYMENT_METHODS.find((m) => m.id === form.payment)?.label || form.payment;
      const origin = window.location.origin;

      const itemLines = items.map((i) => {
        const lineTotal = i.product.price * i.quantity;
        return (
          `🛍️ *${i.product.name}* — ${i.size}, ${i.color}\n` +
          `   ${i.quantity}x × ${i.product.price.toLocaleString()} MT = ${lineTotal.toLocaleString()} MT\n` +
          (i.notes ? `   🧵 ${i.notes}\n` : "") +
          `   ${origin}/produto/${i.product.id}`
        );
      });

      const msgText =
        `🧾 *NOVA ENCOMENDA — Zero Graus*\n` +
        `━━━━━━━━━━━━━━━━━━━━\n\n` +
        `👤 *Cliente:* ${form.name}\n` +
        `📞 *Telefone:* ${form.phone}\n` +
        `📍 *Morada:* ${form.address}\n` +
        `💳 *Pagamento:* ${payLabel}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `📦 *PRODUTOS*\n\n` +
        `${itemLines.join("\n\n")}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `📋 Subtotal: ${subtotal().toLocaleString()} MT\n` +
        `🚚 Entrega: ${shipping === 0 ? "Grátis 🎉" : shipping.toLocaleString() + " MT"}\n` +
        `💰 *TOTAL: ${total.toLocaleString()} MT*`;

      // Open WhatsApp
      window.open(waUrl(msgText), "_blank");

      // Save order to DB silently (non-blocking)
      ordersApi.create({
        customer: form.name,
        phone:    form.phone,
        address:  form.address,
        payment:  payLabel,
        products: items.map((i) => `${i.quantity}x ${i.product.name} (${i.size}, ${i.color})`),
        total,
        status:   "pending",
        createdAt: new Date().toISOString(),
      }).catch(() => {}); // fail silently — WhatsApp is the primary channel

      await new Promise((r) => setTimeout(r, 600));
      clearCart();
      setStep("done");
      setLoading(false);
    };

    return (
      <div className="pb-safe page-enter">
        <div className="px-4 pt-4">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-5">
            <button onClick={() => setStep("cart")} className="flex items-center gap-1.5 text-gray-400 text-xs font-bold">
              ← Carrinho
            </button>
            <ChevronRight size={13} className="text-gray-300" />
            <span className="text-xs font-black text-black">Finalizar</span>
          </div>

          {/* Order summary mini */}
          <div className="bg-white rounded-2xl p-4 mb-4">
            <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3">Resumo</p>
            {items.map((item) => (
              <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex items-center gap-2.5 mb-2 last:mb-0">
                <img src={getProductImage(item.product, item.color)} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold line-clamp-1">{item.product.name}</p>
                  <p className="text-[10px] text-gray-400">{item.quantity}x · {item.size} · {item.color}</p>
                  {item.notes && <p className="text-[10px] text-[#1D4ED8] font-semibold truncate">{item.notes}</p>}
                </div>
                <span className="text-xs font-black text-[#1D4ED8]">{(item.product.price * item.quantity).toLocaleString()} MT</span>
              </div>
            ))}
            <div className="border-t border-[#F2F2F2] mt-3 pt-3 flex justify-between">
              <span className="text-sm font-black">Total</span>
              <span className="text-sm font-black text-[#1D4ED8]">{total.toLocaleString()} MT</span>
            </div>
          </div>

          {/* Delivery form */}
          <div className="bg-white rounded-2xl p-4 mb-4 space-y-3">
            <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-1">Dados de entrega</p>
            <input
              placeholder="Nome completo *"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium"
            />
            <input
              placeholder="Telemóvel (WhatsApp) *"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl bg-[#F7F7F7] text-sm font-medium"
            />
            <textarea
              placeholder="Morada completa de entrega *"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              rows={2}
              className="w-full px-4 py-3 rounded-xl bg-[#F7F7F7] text-sm font-medium resize-none"
            />
          </div>

          {/* Payment */}
          <div className="bg-white rounded-2xl p-4 mb-4">
            <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3">Método de pagamento</p>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setForm((f) => ({ ...f, payment: m.id }))}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 transition-all text-left ${
                    form.payment === m.id
                      ? "border-black bg-black/5"
                      : "border-[#EBEBEB] bg-[#F7F7F7]"
                  }`}
                >
                  <span className="text-lg">{m.emoji}</span>
                  <span className="text-xs font-bold text-black leading-tight">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            disabled={!isValid || loading}
            onClick={handleSubmit}
            className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl text-sm font-black disabled:opacity-30 transition-opacity mb-4"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <><MessageCircle size={17} /> CONFIRMAR ENCOMENDA</>
            )}
          </button>
          <p className="text-[11px] text-center text-gray-400 mb-4">
            Serás redirecionado para WhatsApp para confirmar
          </p>
        </div>
      </div>
    );
  }

  // ── CART ──────────────────────────────────────────────────────────
  return (
    <div className="pb-safe page-enter">
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between mb-4">
          <p className="text-base font-black">{items.length} item{items.length !== 1 ? "s" : ""}</p>
          <button
            onClick={() => { clearCart(); toast("Carrinho limpo"); }}
            className="text-xs text-gray-400 flex items-center gap-1 font-bold active:text-red-500"
          >
            <Trash2 size={12} /> Limpar
          </button>
        </div>

        {/* Items */}
        <div className="flex flex-col gap-3 mb-4">
          {items.map((item) => (
            <div key={`${item.product.id}-${item.size}-${item.color}`} className="bg-white rounded-2xl p-3 flex gap-3">
              <img
                src={getProductImage(item.product, item.color)}
                alt={item.product.name}
                className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black uppercase leading-tight line-clamp-2">{item.product.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{item.size} · {item.color}</p>
                {item.notes && <p className="text-[10px] text-[#1D4ED8] font-semibold mt-0.5">{item.notes}</p>}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 bg-[#F0F0F0] rounded-xl px-2 py-1">
                    <button
                      onClick={() => updateQty(item.product.id, item.size, item.color, item.quantity - 1)}
                      className="w-5 h-5 flex items-center justify-center"
                    >
                      <Minus size={11} strokeWidth={2.5} />
                    </button>
                    <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.product.id, item.size, item.color, item.quantity + 1)}
                      className="w-5 h-5 flex items-center justify-center"
                    >
                      <Plus size={11} strokeWidth={2.5} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black" style={{ color: "#1D4ED8" }}>
                      {(item.product.price * item.quantity).toLocaleString()} MT
                    </span>
                    <button
                      onClick={() => removeItem(item.product.id, item.size, item.color)}
                      className="w-6 h-6 rounded-full bg-[#F0F0F0] flex items-center justify-center"
                    >
                      <Trash2 size={11} className="text-gray-500" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl p-4 mb-4">
          <p className="text-sm font-black mb-3">Resumo da encomenda</p>
          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-bold">{subtotal().toLocaleString()} MT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Entrega</span>
              <span className={`font-bold ${shipping === 0 ? "text-green-600" : ""}`}>
                {shipping === 0 ? "Grátis 🎉" : `${shipping.toLocaleString()} MT`}
              </span>
            </div>
            {shipping > 0 && (
              <p className="text-[11px] text-gray-400 bg-[#F7F7F7] rounded-xl px-3 py-2 leading-relaxed">
                💡 Encomendas acima de 2.000 MT têm entrega grátis
              </p>
            )}
            <div className="border-t border-[#EBEBEB] pt-2 mt-0.5 flex justify-between items-center">
              <span className="font-black">Total</span>
              <span className="font-black text-xl" style={{ color: "#1D4ED8" }}>{total.toLocaleString()} MT</span>
            </div>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => setStep("checkout")}
          className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl text-sm font-black mb-3 active:scale-[0.98] transition-transform"
        >
          FINALIZAR ENCOMENDA <ArrowRight size={16} />
        </button>
        <Link href="/produtos" className="block text-center text-sm font-bold text-gray-400 pb-4">
          ← Continuar a Comprar
        </Link>
      </div>
    </div>
  );
}
