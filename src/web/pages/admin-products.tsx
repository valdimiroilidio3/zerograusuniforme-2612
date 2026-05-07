import { useState, useEffect, useRef } from "react";
import { Search, Plus, Pencil, Trash2, Package, X, Check, Upload, Image, Video, RefreshCw, Loader2 } from "lucide-react";
import { productsApi, uploadFile, type ApiProduct } from "@/lib/api";
import { toast } from "sonner";

const CATEGORIES = ["escolar", "mochilas", "profissional", "segurança", "higiene", "calçado"];

const EMPTY: Partial<ApiProduct> = {
  inStock: true, featured: false,
  rating: 4.5, reviews: 0,
  category: "escolar", image: "/prod-shirt.jpg",
  images: [], video: "",
  sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"], colors: [],
};

function UploadZone({ onUploaded, accept, label, icon: Icon }: {
  onUploaded: (url: string) => void;
  accept: string;
  label: string;
  icon: React.ElementType;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadFile(file);
      onUploaded(url);
      toast.success("Ficheiro enviado");
    } catch {
      toast.error("Erro ao enviar ficheiro");
    } finally {
      setUploading(false);
      if (ref.current) ref.current.value = "";
    }
  };

  return (
    <button
      type="button"
      onClick={() => ref.current?.click()}
      disabled={uploading}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-xs font-medium text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors disabled:opacity-50"
    >
      {uploading ? <Loader2 size={12} className="animate-spin" /> : <Icon size={12} />}
      {uploading ? "A enviar..." : label}
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={handle} />
    </button>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [form, setForm]         = useState<Partial<ApiProduct>>(EMPTY);
  const [editing, setEditing]   = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  const load = async () => {
    setLoading(true);
    try {
      const rows = await productsApi.list();
      setProducts(rows);
    } catch {
      toast.error("Erro ao carregar produtos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof ApiProduct, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      (!q || p.name.toLowerCase().includes(q) || p.category.includes(q)) &&
      (!catFilter || p.category === catFilter)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset page on filter change
  const setSearch2 = (v: string) => { setSearch(v); setPage(1); };
  const setCatFilter2 = (v: string) => { setCatFilter(v); setPage(1); };

  const openNew  = () => { setEditing(null); setForm({ ...EMPTY }); setShowForm(true); };
  const openEdit = (p: ApiProduct) => { setEditing(p.id); setForm({ ...p }); setShowForm(true); };
  const closeForm = () => setShowForm(false);

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar produto?")) return;
    try {
      await productsApi.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Produto eliminado");
    } catch {
      toast.error("Erro ao eliminar");
    }
  };

  const handleSave = async () => {
    if (!form.name?.trim() || !form.price) { toast.error("Nome e preço obrigatórios"); return; }
    setSaving(true);
    try {
      if (editing) {
        await productsApi.update(editing, form);
        setProducts((prev) => prev.map((p) => p.id === editing ? { ...p, ...form } as ApiProduct : p));
        toast.success("Guardado");
      } else {
        const { id } = await productsApi.create(form);
        const now = new Date().toISOString();
        setProducts((prev) => [{
          id,
          name: form.name!,
          description: form.description || "",
          price: form.price!,
          originalPrice: form.originalPrice,
          image: form.image || "/prod-shirt.jpg",
          images: form.images || [],
          video: form.video || "",
          category: form.category || "escolar",
          sizes: form.sizes || ["M"],
          colors: form.colors || [],
          rating: 4.5, reviews: 0,
          inStock: form.inStock ?? true,
          featured: form.featured ?? false,
          createdAt: now, updatedAt: now,
        }, ...prev]);
        toast.success("Produto adicionado");
      }
      closeForm();
    } catch {
      toast.error("Erro ao guardar");
    } finally {
      setSaving(false);
    }
  };

  // Image gallery management
  const addGalleryImage = (url: string) => set("images", [...(form.images || []), url]);
  const removeGalleryImage = (idx: number) => set("images", (form.images || []).filter((_, i) => i !== idx));

  return (
    <div className="space-y-3 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Produtos</h1>
          <p className="text-xs text-gray-400">{filtered.length} de {products.length} produtos</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-400 hover:text-gray-700">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 transition-colors"
          >
            <Plus size={13} /> Novo Produto
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[160px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch2(e.target.value)}
            placeholder="Pesquisar..."
            className="w-full h-8 pl-8 pr-3 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-gray-400"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter2(e.target.value)}
          className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none"
        >
          <option value="">Todas categorias</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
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
                  {["Produto","Categoria","Preço","Stock","★",""].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 py-2 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors group">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="relative flex-shrink-0">
                          <img src={p.image} alt="" className="w-8 h-8 rounded-lg object-cover" />
                          {p.video && (
                            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-blue-600 rounded-full flex items-center justify-center">
                              <Video size={7} className="text-white" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate max-w-[180px]">{p.name}</p>
                          <p className="text-[10px] text-gray-400">
                            {p.images?.length > 0 ? `${p.images.length + 1} imagens` : "1 imagem"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{p.category}</span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <p className="text-xs font-bold text-gray-900">{p.price.toLocaleString()} MT</p>
                      {p.originalPrice && (
                        <p className="text-[10px] text-gray-400 line-through">{p.originalPrice.toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.inStock ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                        {p.inStock ? "Stock" : "Esgotado"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      {p.featured ? <Check size={12} className="text-blue-700 mx-auto" strokeWidth={3} /> : <span className="text-gray-200">—</span>}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(p)} className="w-6 h-6 rounded-md hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700">
                          <Pencil size={11} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="w-6 h-6 rounded-md hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500">
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-gray-400">
                <Package size={28} className="mx-auto mb-2 opacity-20" />
                <p className="text-xs">Nenhum produto encontrado</p>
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

      {/* ── FORM MODAL ────────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <p className="text-sm font-black text-gray-900">{editing ? "Editar Produto" : "Novo Produto"}</p>
              <button onClick={closeForm} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200">
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-3">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nome *</label>
                <input
                  value={form.name || ""}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                  placeholder="Ex: Camisa Escolar Manga Curta"
                />
              </div>

              {/* Price + Original */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Preço (MT) *</label>
                  <input
                    type="number" value={form.price || ""}
                    onChange={(e) => set("price", Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                    placeholder="450"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Preço Original</label>
                  <input
                    type="number" value={form.originalPrice || ""}
                    onChange={(e) => set("originalPrice", Number(e.target.value) || undefined)}
                    className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                    placeholder="550"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Categoria</label>
                <select
                  value={form.category || "escolar"}
                  onChange={(e) => set("category", e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400 bg-white"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Descrição</label>
                <textarea
                  value={form.description || ""}
                  onChange={(e) => set("description", e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400 resize-none"
                />
              </div>

              {/* ── IMAGEM PRINCIPAL ──────────────────────────────── */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Imagem principal</label>
                <div className="flex items-start gap-3">
                  {form.image && (
                    <img src={form.image} alt="" className="w-14 h-14 rounded-xl object-cover border border-gray-200 flex-shrink-0" />
                  )}
                  <div className="flex-1 space-y-1.5">
                    <input
                      value={form.image || ""}
                      onChange={(e) => set("image", e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                      placeholder="URL ou faça upload"
                    />
                    <UploadZone
                      accept="image/*"
                      label="Fazer upload de imagem"
                      icon={Upload}
                      onUploaded={(url) => set("image", url)}
                    />
                  </div>
                </div>
              </div>

              {/* ── GALERIA DE IMAGENS ────────────────────────────── */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Galeria ({(form.images?.length || 0)} imagens extra)
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {(form.images || []).map((img, i) => (
                    <div key={i} className="relative group">
                      <img src={img} alt="" className="w-12 h-12 rounded-lg object-cover border border-gray-200" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={8} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <UploadZone
                    accept="image/*"
                    label="Adicionar imagem à galeria"
                    icon={Image}
                    onUploaded={addGalleryImage}
                  />
                </div>
              </div>

              {/* ── VÍDEO ─────────────────────────────────────────── */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Vídeo do produto</label>
                <div className="space-y-1.5">
                  {form.video && (
                    <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-3 py-2">
                      <Video size={12} className="text-blue-600 flex-shrink-0" />
                      <span className="text-[10px] text-blue-700 truncate flex-1">{form.video.split('/').pop()}</span>
                      <button type="button" onClick={() => set("video", "")} className="text-blue-400 hover:text-blue-600">
                        <X size={10} />
                      </button>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      value={form.video || ""}
                      onChange={(e) => set("video", e.target.value)}
                      className="flex-1 h-8 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                      placeholder="URL do vídeo"
                    />
                    <UploadZone
                      accept="video/*"
                      label="Upload vídeo"
                      icon={Video}
                      onUploaded={(url) => set("video", url)}
                    />
                  </div>
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tamanhos (vírgula)</label>
                <input
                  value={Array.isArray(form.sizes) ? form.sizes.join(", ") : ""}
                  onChange={(e) => set("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                  placeholder="nr4, nr6, XS, S, M, L, XL, XXL"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6">
                {([["inStock", "Em stock"], ["featured", "Destaque"]] as const).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 cursor-pointer">
                    <div
                      onClick={() => set(k, !form[k])}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${form[k] ? "bg-gray-900" : "bg-gray-200"}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[k] ? "translate-x-4" : "translate-x-0.5"}`} />
                    </div>
                    <span className="text-xs font-medium text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-2 px-5 py-3.5 border-t border-gray-100">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 h-9 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {saving && <Loader2 size={12} className="animate-spin" />}
                {editing ? "Guardar alterações" : "Adicionar produto"}
              </button>
              <button
                onClick={closeForm}
                className="px-4 h-9 rounded-lg border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
