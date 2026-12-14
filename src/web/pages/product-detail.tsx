import { useState } from "react";
import { useParams, Link } from "wouter";
import { Heart, ShoppingBag, Star, Check, MessageCircle, Minus, Plus, ChevronDown, ChevronUp, Ruler, Scissors, ChevronRight, X } from "lucide-react";
import { getProductImage, products as staticProducts } from "@/lib/data";
import type { ColorOption } from "@/lib/data";
import { useProducts } from "@/lib/useProducts";
import { waUrl } from "@/lib/settings";
import { useCartStore } from "@/lib/store";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { usePageTitle, useMetaDescription } from "@/lib/useSEO";
import { KIDS_SIZES, ADULT_SIZES, isKidsSize, isAdultSize } from "@/lib/sizes";
import { SCHOOLS } from "@/lib/schools";

// Categorias e tags que suportam bordado
const EMBROIDERY_TAGS = ["camisa", "camisete", "camisola", "hoodie", "sweatshirt", "polo"];
const EMBROIDERY_CATEGORIES = ["escolar", "profissional"];
function supportsEmbroidery(product: { category: string; tags?: string[] }): boolean {
  if (!EMBROIDERY_CATEGORIES.includes(product.category)) return false;
  if (!product.tags || product.tags.length === 0) return true; // categoria escolar sem tags = inclui
  return product.tags.some(t => EMBROIDERY_TAGS.includes(t));
}

// Determine se uma cor clara precisa de texto escuro no check
function isLight(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 186;
}

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const { products, loading } = useProducts();
  const product = products.find((p) => p.id === params.id) ?? null;
  const { addItem, toggleWishlist, isInWishlist } = useCartStore();

  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(product?.colors[0] || null);
  const [qty, setQty] = useState(1);
  const [detailOpen, setDetailOpen] = useState(true);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  // Bordado
  const [wantEmbroidery, setWantEmbroidery] = useState(false);
  const [embroideryMode, setEmbroideryMode] = useState<"school" | "manual">("school");
  const [embroiderySchool, setEmbroiderySchool] = useState("");
  const [embroideryManual, setEmbroideryManual] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");

  // Keep size/color in sync when product loads from DB
  const prevId = useState(params.id)[0];
  if (product && !selectedSize && product.sizes[0]) setSelectedSize(product.sizes[0]);
  if (product && !selectedColor && product.colors[0]) setSelectedColor(product.colors[0]);

  // Still fetching — show skeleton
  if (loading && !product) {
    return (
      <>
        <Navbar title="" back="/produtos" />
        <div className="pb-28 px-4 pt-3 space-y-4 animate-pulse">
          <div className="rounded-3xl bg-gray-200 aspect-square w-full" />
          <div className="h-7 w-2/3 bg-gray-200 rounded-xl" />
          <div className="h-4 w-1/2 bg-gray-100 rounded-xl" />
          <div className="flex gap-2">
            {[1,2,3,4].map(i => <div key={i} className="w-11 h-10 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="h-12 bg-gray-200 rounded-2xl w-full" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="text-6xl">😕</div>
        <p className="font-bold text-gray-800">Produto não encontrado</p>
        <Link href="/produtos" className="text-sm font-semibold underline">Ver produtos</Link>
      </div>
    );
  }

  void prevId; // suppress unused warning

  usePageTitle(product.name);
  useMetaDescription(`${product.name} — ${product.price.toLocaleString()} MT · ${product.description.slice(0, 120)}`);

  const inWishlist = isInWishlist(product.id);
  const related = products.filter((p) => p.category === product!.category && p.id !== product!.id).slice(0, 4);

  const embroideryText = wantEmbroidery
    ? (embroideryMode === "school" ? embroiderySchool : embroideryManual).trim()
    : "";
  const embroideryLabel = embroideryText ? `Bordado: ${embroideryText}` : undefined;

  const handleAddToCart = () => {
    if (wantEmbroidery && !embroideryText) {
      toast.error("Indica a escola ou instituição para o bordado");
      return;
    }
    for (let i = 0; i < qty; i++) {
      addItem(product, selectedSize, selectedColor?.name || product.colors[0]?.name || "Único", embroideryLabel);
    }
    toast.success(embroideryLabel ? "Adicionado ao carrinho com bordado ✂️" : "Adicionado ao carrinho");
  };

  const handleWhatsApp = () => {
    const link = `${window.location.origin}/produto/${product!.id}`;
    const msg =
      `Olá! Tenho interesse neste produto:\n\n` +
      `🛍️ *${product!.name}*\n` +
      `📏 Tamanho: ${selectedSize}\n` +
      `🎨 Cor: ${selectedColor?.name || "—"}\n` +
      `📦 Quantidade: ${qty}\n` +
      (embroideryLabel ? `✂️ ${embroideryLabel}\n` : "") +
      `💰 Total: ${(product!.price * qty).toLocaleString()} MT\n\n` +
      `🔗 ${link}`;
    window.open(waUrl(msg), "_blank");
  };

  return (
    <>
      <Navbar title={product.name} back="/produtos" />

      <div className="pb-44 page-enter">
        {/* Image */}
        <div className="px-4 pt-3">
          <div className="relative rounded-3xl overflow-hidden bg-white aspect-square">
            <img
              src={getProductImage(product, selectedColor?.name)}
              alt={product.name}
              className="w-full h-full object-contain transition-opacity duration-200"
              key={selectedColor?.name}
            />

            <button
              onClick={() => toggleWishlist(product.id)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center"
            >
              <Heart size={17} strokeWidth={2} className={inWishlist ? "fill-[#1D4ED8] text-[#1D4ED8]" : "text-gray-500"} />
            </button>
            {product.inStock && (
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                <Check size={12} className="text-green-600" strokeWidth={3} />
                <span className="text-xs font-bold text-green-700">Em stock</span>
              </div>
            )}
          </div>
          {product.photoCredit && (
            <p className="mt-2 text-[11px] text-gray-500">Fotografia de referência; o produto e a cor selecionada podem ser diferentes. Foto: <a href={product.photoCredit.source} target="_blank" rel="noopener noreferrer" className="underline">{product.photoCredit.author}</a> · <a href={product.photoCredit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{product.photoCredit.license}</a>.</p>
          )}
          {product.image.startsWith("/products/") && (
            <p className="mt-2 text-[11px] text-gray-500">Imagem ilustrativa gerada por IA. A cor apresentada pode diferir da selecionada.</p>
          )}
        </div>

        {/* Price + Title */}
        <div className="px-4 pt-4">
          <p className="text-2xl font-black" style={{ color: "#1D4ED8" }}>
            {product.price.toLocaleString()} MT
          </p>
          <h1 className="text-base font-black uppercase tracking-wide mt-1 leading-snug">{product.name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} className={i < Math.round(product.rating) ? "fill-[#1D4ED8] text-[#1D4ED8]" : "text-gray-200 fill-gray-200"} />
              ))}
            </div>
            <span className="text-xs font-semibold text-gray-500">{product.rating} ({product.reviews})</span>
          </div>
        </div>

        {/* Tags */}
        <div className="px-4 pt-3">
          <div className="flex gap-2 flex-wrap">
            <span className="tag tag-outline text-[11px]">{product.category.toUpperCase()}</span>
          </div>
        </div>

        {/* SIZE PICKER */}
        <div className="px-4 pt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400">
              Tamanho — <span className="text-black">{selectedSize}</span>
            </p>
            <button
              onClick={() => setSizeChartOpen(!sizeChartOpen)}
              className="flex items-center gap-1 text-[10px] font-bold text-gray-500 hover:text-black transition-colors"
            >
              <Ruler size={12} />
              {sizeChartOpen ? "Fechar tabela" : "Ver tabela de tamanhos"}
            </button>
          </div>

          {/* Grouped size buttons */}
          {(() => {
            const kids = product.sizes.filter(isKidsSize);
            const adults = product.sizes.filter(isAdultSize);
            const other = product.sizes.filter(s => !isKidsSize(s) && !isAdultSize(s));
            return (
              <div className="space-y-2">
                {kids.length > 0 && (
                  <div>
                    {(adults.length > 0 || other.length > 0) && (
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5">Crianças</p>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      {kids.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                            selectedSize === size
                              ? "bg-black text-white border-black"
                              : "border-[#EBEBEB] text-gray-700 bg-white"
                          }`}
                        >
                          {size}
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
                      {adults.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                            selectedSize === size
                              ? "bg-black text-white border-black"
                              : "border-[#EBEBEB] text-gray-700 bg-white"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {other.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {other.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                          selectedSize === size
                            ? "bg-black text-white border-black"
                            : "border-[#EBEBEB] text-gray-700 bg-white"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Size chart accordion */}
          {sizeChartOpen && (
            <div className="mt-3 rounded-2xl border border-[#EBEBEB] overflow-hidden text-xs">
              {/* Kids table */}
              {product.sizes.some(isKidsSize) && (
                <div className="p-3 border-b border-[#EBEBEB]">
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Crianças</p>
                  <table className="w-full text-center border-collapse">
                    <thead>
                      <tr className="text-gray-400">
                        <th className="py-1.5 font-bold text-left">Tamanho</th>
                        <th className="py-1.5 font-bold">Idade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {KIDS_SIZES.map((s) => (
                        <tr
                          key={s.value}
                          className={`border-t border-[#F5F5F5] ${selectedSize === s.value ? "bg-black text-white rounded" : ""}`}
                        >
                          <td className={`py-1.5 font-bold text-left pl-1 ${selectedSize === s.value ? "text-white" : "text-gray-800"}`}>{s.value}</td>
                          <td className={`py-1.5 ${selectedSize === s.value ? "text-white" : "text-gray-500"}`}>{s.age}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {/* Adults table */}
              {product.sizes.some(isAdultSize) && (
                <div className="p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Adultos</p>
                  <div className="flex gap-2 flex-wrap">
                    {ADULT_SIZES.map((s) => (
                      <div
                        key={s.value}
                        className={`px-3 py-1.5 rounded-lg font-bold border ${selectedSize === s.value ? "bg-black text-white border-black" : "border-[#EBEBEB] text-gray-700"}`}
                      >
                        {s.value}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* COLOR SWATCH PICKER */}
        <div className="px-4 pt-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2">
            Cor — <span className="text-black">{selectedColor?.name || "—"}</span>
          </p>
          <div className="flex gap-2.5 flex-wrap">
            {product.colors.map((color) => {
              const isSelected = selectedColor?.name === color.name;
              const light = isLight(color.hex);
              return (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color)}
                  title={color.name}
                  className="relative w-9 h-9 rounded-full transition-all"
                  style={{
                    background: color.hex,
                    border: isSelected ? "3px solid #111111" : "2px solid #DCDCDC",
                    boxShadow: isSelected ? "0 0 0 2px white, 0 0 0 4px #111111" : "none",
                  }}
                >
                  {isSelected && (
                    <Check
                      size={14}
                      strokeWidth={3}
                      className="absolute inset-0 m-auto"
                      style={{ color: light ? "#111111" : "#FFFFFF" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── BORDADO ─────────────────────────────────────────────────── */}
        {supportsEmbroidery(product) && (
          <div className="px-4 pt-4">
            {/* Toggle principal */}
            <button
              onClick={() => setWantEmbroidery(!wantEmbroidery)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all ${
                wantEmbroidery
                  ? "border-[#1D4ED8] bg-[#EFF6FF]"
                  : "border-[#EBEBEB] bg-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Scissors size={16} className={wantEmbroidery ? "text-[#1D4ED8]" : "text-gray-400"} />
                <div className="text-left">
                  <p className={`text-xs font-black ${wantEmbroidery ? "text-[#1D4ED8]" : "text-gray-700"}`}>
                    Quero com bordado
                  </p>
                  <p className="text-[10px] text-gray-400 font-medium">Nome da escola / instituição</p>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                wantEmbroidery ? "border-[#1D4ED8] bg-[#1D4ED8]" : "border-gray-300 bg-white"
              }`}>
                {wantEmbroidery && <Check size={11} strokeWidth={3} className="text-white" />}
              </div>
            </button>

            {/* Painel expandido */}
            {wantEmbroidery && (
              <div className="mt-2 rounded-2xl border border-[#EBEBEB] overflow-hidden bg-white">
                {/* Tabs escola / manual */}
                <div className="flex border-b border-[#EBEBEB]">
                  <button
                    onClick={() => setEmbroideryMode("school")}
                    className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors ${
                      embroideryMode === "school"
                        ? "text-[#1D4ED8] border-b-2 border-[#1D4ED8] bg-[#EFF6FF]"
                        : "text-gray-400"
                    }`}
                  >
                    Escolher Escola
                  </button>
                  <button
                    onClick={() => setEmbroideryMode("manual")}
                    className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors ${
                      embroideryMode === "manual"
                        ? "text-[#1D4ED8] border-b-2 border-[#1D4ED8] bg-[#EFF6FF]"
                        : "text-gray-400"
                    }`}
                  >
                    Escrever Manualmente
                  </button>
                </div>

                {embroideryMode === "school" ? (
                  <div className="p-3">
                    {/* Search */}
                    <div className="relative mb-2">
                      <input
                        type="text"
                        placeholder="Pesquisar escola..."
                        value={schoolSearch}
                        onChange={(e) => setSchoolSearch(e.target.value)}
                        className="w-full h-9 pl-3 pr-8 rounded-xl border border-[#EBEBEB] text-xs focus:outline-none focus:border-[#1D4ED8] bg-[#FAFAFA]"
                      />
                      {schoolSearch && (
                        <button onClick={() => setSchoolSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <X size={12} className="text-gray-400" />
                        </button>
                      )}
                    </div>
                    {/* Lista */}
                    <div className="max-h-44 overflow-y-auto space-y-0.5 pr-1">
                      {SCHOOLS.filter(s =>
                        s.toLowerCase().includes(schoolSearch.toLowerCase())
                      ).map((school) => (
                        <button
                          key={school}
                          onClick={() => { setEmbroiderySchool(school); setSchoolSearch(""); }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                            embroiderySchool === school
                              ? "bg-[#1D4ED8] text-white font-bold"
                              : "hover:bg-[#F5F5F5] text-gray-700 font-medium"
                          }`}
                        >
                          <span>{school}</span>
                          {embroiderySchool === school && <Check size={12} strokeWidth={3} />}
                        </button>
                      ))}
                      {SCHOOLS.filter(s => s.toLowerCase().includes(schoolSearch.toLowerCase())).length === 0 && (
                        <p className="text-xs text-gray-400 text-center py-3">Nenhuma escola encontrada</p>
                      )}
                    </div>
                    {embroiderySchool && (
                      <div className="mt-2 flex items-center gap-2 bg-[#EFF6FF] rounded-xl px-3 py-2">
                        <Check size={12} className="text-[#1D4ED8]" strokeWidth={3} />
                        <span className="text-xs font-bold text-[#1D4ED8]">{embroiderySchool}</span>
                        <button onClick={() => setEmbroiderySchool("")} className="ml-auto">
                          <X size={12} className="text-[#1D4ED8]" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3">
                    <input
                      type="text"
                      placeholder="Ex: Escola Secundária Josina Machel..."
                      value={embroideryManual}
                      onChange={(e) => setEmbroideryManual(e.target.value)}
                      maxLength={60}
                      className="w-full h-10 px-3 rounded-xl border border-[#EBEBEB] text-xs focus:outline-none focus:border-[#1D4ED8] bg-[#FAFAFA]"
                    />
                    <p className="text-[10px] text-gray-400 mt-1.5 text-right">{embroideryManual.length}/60</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* QTY */}
        <div className="px-4 pt-4 flex items-center gap-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-gray-400">Quantidade</p>
          <div className="flex items-center gap-3 bg-white rounded-xl px-3 py-2 shadow-sm">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>
              <Minus size={14} strokeWidth={2.5} />
            </button>
            <span className="text-sm font-black w-4 text-center">{qty}</span>
            <button onClick={() => setQty(qty + 1)}>
              <Plus size={14} strokeWidth={2.5} />
            </button>
          </div>
          <span className="text-sm font-bold text-gray-500 ml-auto">{(product.price * qty).toLocaleString()} MT</span>
        </div>

        {/* DETAIL */}
        <div className="px-4 pt-5">
          <button
            onClick={() => setDetailOpen(!detailOpen)}
            className="flex items-center justify-between w-full py-3 border-t border-b border-[#EBEBEB]"
          >
            <span className="text-xs font-black uppercase tracking-widest">Detalhe do Produto</span>
            {detailOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {detailOpen && (
            <p className="text-sm text-gray-500 leading-relaxed pt-3 pb-2">{product.description}</p>
          )}
        </div>

        {/* WhatsApp */}
        <div className="px-4 pt-4">
          <button
            onClick={handleWhatsApp}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold border-2 border-[#EBEBEB] text-gray-700 bg-white"
          >
            <MessageCircle size={16} />
            Encomendar via WhatsApp
          </button>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="px-4 pt-6">
            <h2 className="text-sm font-black uppercase tracking-wider mb-3">Pode também gostar</h2>
            <div className="grid grid-cols-2 gap-3">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fixed bottom CTA — above BottomNav (h≈56px) */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-40 bg-white px-4 pt-3 w-full"
        style={{
          maxWidth: 480,
          bottom: "calc(56px + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid #EBEBEB",
          paddingBottom: 12,
        }}
      >
        <button
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-black text-white text-sm font-bold disabled:opacity-50"
        >
          <ShoppingBag size={18} />
          {product.inStock ? "ADICIONAR AO CARRINHO" : "ESGOTADO"}
        </button>
      </div>
    </>
  );
}
