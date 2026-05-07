import { useState, useMemo } from "react";
import { Search, X, MessageCircle, Building2, ShoppingBag, ChevronRight, Check, ChevronDown, Minus, Plus } from "lucide-react";
import { Link } from "wouter";
import { SCHOOLS } from "@/lib/schools";
import { waUrl } from "@/lib/settings";
import { usePageTitle } from "@/lib/useSEO";
import { useProducts } from "@/lib/useProducts";
import { useCartStore } from "@/lib/store";
import { toast } from "sonner";
import type { Product } from "@/lib/data";
import { isKidsSize, isAdultSize } from "@/lib/sizes";

// Produtos que suportam bordado
const EMBROIDERY_CATEGORIES = ["escolar", "profissional"];

type Step = "school" | "product" | "customize" | "done";

export default function Schools() {
  usePageTitle("Escolas & Bordados");

  const { products } = useProducts();
  const { addItem } = useCartStore();

  // ── Estado principal ──────────────────────────────────────────────
  const [step, setStep] = useState<Step>("school");
  const [search, setSearch] = useState("");
  const [selectedSchool, setSelectedSchool] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [qty, setQty] = useState(1);
  const [embroideryNote, setEmbroideryNote] = useState("");

  // Produtos elegíveis para bordado
  const embroideryProducts = useMemo(
    () => products.filter(p => EMBROIDERY_CATEGORIES.includes(p.category) && p.inStock),
    [products]
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return SCHOOLS;
    const q = search.toLowerCase();
    return SCHOOLS.filter(s => s.toLowerCase().includes(q));
  }, [search]);

  const resetFlow = () => {
    setStep("school");
    setSelectedSchool(null);
    setSelectedProduct(null);
    setSelectedSize("");
    setSelectedColor("");
    setQty(1);
    setEmbroideryNote("");
    setSearch("");
  };

  const pickSchool = (school: string) => {
    setSelectedSchool(school);
    setEmbroideryNote(`Bordado: ${school}`);
    setStep("product");
  };

  const pickProduct = (p: Product) => {
    setSelectedProduct(p);
    setSelectedSize(p.sizes[0] || "");
    setSelectedColor(p.colors[0]?.name || "");
    setStep("customize");
  };

  const handleAddToCart = () => {
    if (!selectedProduct || !selectedSize) return;
    const notes = embroideryNote.trim() || `Bordado: ${selectedSchool}`;
    addItem(selectedProduct, selectedSize, selectedColor || "Sem cor", notes);
    toast.success("Adicionado ao carrinho! 🎒");
    setStep("done");
  };

  // ── STEP: DONE ────────────────────────────────────────────────────
  if (step === "done") {
    return (
      <div className="pb-safe page-enter px-4 pt-6">
        <div className="flex flex-col items-center text-center gap-4 py-10">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
            <Check size={36} className="text-green-600" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xl font-black mb-1">Adicionado ao carrinho!</p>
            <p className="text-sm text-gray-500 leading-relaxed">
              <span className="font-bold">{selectedProduct?.name}</span> com bordado da<br />
              <span className="font-bold">{selectedSchool}</span>
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Link href="/carrinho">
              <button className="w-full py-3.5 bg-black text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2">
                <ShoppingBag size={16} /> VER CARRINHO
              </button>
            </Link>
            <button
              onClick={resetFlow}
              className="w-full py-3 border-2 border-gray-200 rounded-2xl font-bold text-sm text-gray-700"
            >
              Adicionar outro bordado
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-safe page-enter">
      {/* ── Progress bar ──────────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-1.5">
          {(["school", "product", "customize"] as Step[]).map((s, i) => {
            const steps = ["school", "product", "customize"];
            const idx = steps.indexOf(step);
            const done = steps.indexOf(s) < idx;
            const active = s === step;
            return (
              <div key={s} className="flex items-center gap-1.5 flex-1">
                <div className={`flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-black flex-shrink-0 transition-colors ${
                  done ? "bg-black text-white" : active ? "bg-[#1D4ED8] text-white" : "bg-gray-200 text-gray-400"
                }`}>
                  {done ? <Check size={11} strokeWidth={3} /> : i + 1}
                </div>
                <div className={`h-0.5 flex-1 rounded-full transition-colors ${done ? "bg-black" : "bg-gray-200"}`} />
              </div>
            );
          })}
          <div className={`flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-black flex-shrink-0 ${step === "customize" ? "bg-[#1D4ED8] text-white" : "bg-gray-200 text-gray-400"}`}>3</div>
        </div>
        <div className="flex justify-between mt-1.5 px-0.5">
          <span className={`text-[9px] font-bold ${step === "school" ? "text-[#1D4ED8]" : "text-gray-400"}`}>Escola</span>
          <span className={`text-[9px] font-bold ${step === "product" ? "text-[#1D4ED8]" : "text-gray-400"}`}>Produto</span>
          <span className={`text-[9px] font-bold ${step === "customize" ? "text-[#1D4ED8]" : "text-gray-400"}`}>Personalizar</span>
        </div>
      </div>

      <div className="px-4">

        {/* ── STEP 1: Escolher escola ──────────────────────────────── */}
        {step === "school" && (
          <>
            <div className="mb-4">
              <h1 className="text-xl font-black mb-1">Escolhe a tua escola</h1>
              <p className="text-xs text-gray-500">O bordado da escola vai aparecer na peça de roupa</p>
            </div>

            <div className="relative mb-3">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Pesquisar escola..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-11 pr-10 rounded-2xl bg-white text-sm font-medium focus:outline-none shadow-sm border border-gray-100"
                autoFocus
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                  <X size={12} />
                </button>
              )}
            </div>

            <p className="text-[11px] text-gray-400 font-semibold mb-2">
              {filtered.length} escola{filtered.length !== 1 ? "s" : ""}
            </p>

            {filtered.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <Building2 size={36} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm font-semibold">Nenhuma escola encontrada</p>
                <button onClick={() => setSearch("")} className="mt-3 text-xs underline text-[#1D4ED8]">Limpar</button>
              </div>
            ) : (
              <div className="space-y-1.5 mb-4">
                {filtered.map((school) => (
                  <button
                    key={school}
                    onClick={() => pickSchool(school)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-gray-100 hover:border-[#1D4ED8] hover:bg-blue-50 active:scale-[0.98] transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 group-hover:bg-[#1D4ED8]/10">
                        <Building2 size={14} className="text-gray-500 group-hover:text-[#1D4ED8]" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{school}</span>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 group-hover:text-[#1D4ED8] flex-shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── STEP 2: Escolher produto ─────────────────────────────── */}
        {step === "product" && (
          <>
            <button onClick={() => setStep("school")} className="flex items-center gap-1 text-xs font-bold text-gray-400 mb-4 active:text-black">
              ← Mudar escola
            </button>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 mb-5 flex items-center gap-3">
              <Building2 size={18} className="text-[#1D4ED8] flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Escola seleccionada</p>
                <p className="text-sm font-black text-blue-900 leading-tight">{selectedSchool}</p>
              </div>
            </div>

            <h2 className="text-xl font-black mb-1">Escolhe o produto</h2>
            <p className="text-xs text-gray-500 mb-4">Camisas e t-shirts disponíveis para bordado</p>

            <div className="space-y-2.5 mb-4">
              {embroideryProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => pickProduct(p)}
                  className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-[#1D4ED8] hover:bg-blue-50 active:scale-[0.98] transition-all text-left group"
                >
                  <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-gray-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-gray-900 leading-tight">{p.name}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 capitalize">{p.category}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {p.colors.slice(0, 6).map((c) => (
                        <span key={c.name} className="w-3.5 h-3.5 rounded-full border border-gray-200 flex-shrink-0" style={{ background: c.hex }} title={c.name} />
                      ))}
                      {p.colors.length > 6 && <span className="text-[9px] text-gray-400">+{p.colors.length - 6}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className="text-sm font-black text-[#1D4ED8]">{p.price.toLocaleString()} MT</span>
                    <ChevronRight size={14} className="text-gray-300 group-hover:text-[#1D4ED8]" />
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
              <p className="text-xs text-amber-700 font-medium">
                🧵 O preço do bordado será acrescentado após confirmação via WhatsApp.
                Normalmente +150–250 MT por peça dependendo do tamanho e complexidade.
              </p>
            </div>
          </>
        )}

        {/* ── STEP 3: Personalizar ─────────────────────────────────── */}
        {step === "customize" && selectedProduct && (
          <>
            <button onClick={() => setStep("product")} className="flex items-center gap-1 text-xs font-bold text-gray-400 mb-4 active:text-black">
              ← Mudar produto
            </button>

            {/* Resumo */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-5 space-y-3">
              <div className="flex gap-3">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-gray-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Produto</p>
                  <p className="text-sm font-black leading-tight mt-0.5">{selectedProduct.name}</p>
                  <p className="text-[#1D4ED8] font-black text-base mt-1">{selectedProduct.price.toLocaleString()} MT</p>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 flex items-center gap-2">
                <Building2 size={14} className="text-[#1D4ED8] flex-shrink-0" />
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Bordado</p>
                  <p className="text-xs font-bold text-gray-800">{selectedSchool}</p>
                </div>
              </div>
            </div>

            {/* Tamanho */}
            <div className="mb-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2">
                Tamanho — <span className="text-black">{selectedSize}</span>
              </p>
              {(() => {
                const kids = selectedProduct.sizes.filter(isKidsSize);
                const adults = selectedProduct.sizes.filter(isAdultSize);
                const other = selectedProduct.sizes.filter(s => !isKidsSize(s) && !isAdultSize(s));
                return (
                  <div className="space-y-2">
                    {kids.length > 0 && (
                      <div>
                        {(adults.length > 0 || other.length > 0) && (
                          <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5">Crianças</p>
                        )}
                        <div className="flex gap-2 flex-wrap">
                          {kids.map((s) => (
                            <button
                              key={s}
                              onClick={() => setSelectedSize(s)}
                              className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                                selectedSize === s ? "bg-black text-white border-black" : "border-[#EBEBEB] text-gray-700 bg-white"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {adults.length > 0 && (
                      <div>
                        {kids.length > 0 && (
                          <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5 mt-2">Adultos</p>
                        )}
                        <div className="flex gap-2 flex-wrap">
                          {adults.map((s) => (
                            <button
                              key={s}
                              onClick={() => setSelectedSize(s)}
                              className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                                selectedSize === s ? "bg-black text-white border-black" : "border-[#EBEBEB] text-gray-700 bg-white"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {other.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {other.map((s) => (
                          <button
                            key={s}
                            onClick={() => setSelectedSize(s)}
                            className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                              selectedSize === s ? "bg-black text-white border-black" : "border-[#EBEBEB] text-gray-700 bg-white"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Cor */}
            {selectedProduct.colors.length > 0 && (
              <div className="mb-4">
                <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2">
                  Cor — <span className="text-black">{selectedColor || "—"}</span>
                </p>
                <div className="flex gap-2.5 flex-wrap">
                  {selectedProduct.colors.map((c) => {
                    const isSelected = selectedColor === c.name;
                    const isLight = (() => {
                      const h = c.hex.replace("#", "");
                      const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
                      return (r * 299 + g * 587 + b * 114) / 1000 > 186;
                    })();
                    return (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        className="relative w-9 h-9 rounded-full transition-all"
                        style={{
                          background: c.hex,
                          border: isSelected ? "3px solid #111" : "2px solid #DCDCDC",
                          boxShadow: isSelected ? "0 0 0 2px white, 0 0 0 4px #111" : "none",
                        }}
                      >
                        {isSelected && (
                          <Check size={14} strokeWidth={3} className="absolute inset-0 m-auto" style={{ color: isLight ? "#111" : "#fff" }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantidade */}
            <div className="flex items-center gap-4 mb-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-gray-400">Quantidade</p>
              <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-2 shadow-sm border border-gray-100">
                <button onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} strokeWidth={2.5} /></button>
                <span className="text-sm font-black w-4 text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)}><Plus size={14} strokeWidth={2.5} /></button>
              </div>
              <span className="text-sm font-bold text-gray-500 ml-auto">{(selectedProduct.price * qty).toLocaleString()} MT</span>
            </div>

            {/* Notas do bordado */}
            <div className="mb-5">
              <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2">Notas do bordado</p>
              <textarea
                value={embroideryNote}
                onChange={(e) => setEmbroideryNote(e.target.value)}
                rows={2}
                placeholder={`Ex: Bordado: ${selectedSchool} — lado esquerdo, letras brancas`}
                className="w-full px-4 py-3 rounded-xl bg-white text-sm font-medium border border-gray-200 focus:outline-none focus:border-[#1D4ED8] resize-none"
              />
              <p className="text-[10px] text-gray-400 mt-1">Posição, cor das letras, tamanho — quanto mais detalhe, melhor</p>
            </div>

            {/* Botão carrinho */}
            <button
              onClick={handleAddToCart}
              disabled={!selectedSize}
              className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl text-sm font-black mb-3 disabled:opacity-40"
            >
              <ShoppingBag size={18} />
              ADICIONAR AO CARRINHO
            </button>

            {/* WhatsApp alternativo */}
            <a
              href={waUrl(
                `Olá! Quero encomendar um *${selectedProduct.name}* (${selectedSize}, ${selectedColor}) com bordado da *${selectedSchool}*.\n\nQuantidade: ${qty}\nNotas: ${embroideryNote}`
              )}
              target="_blank" rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold border-2 border-gray-200 text-gray-700 bg-white"
            >
              <MessageCircle size={16} />
              Ou encomendar via WhatsApp
            </a>
          </>
        )}

      </div>
    </div>
  );
}
