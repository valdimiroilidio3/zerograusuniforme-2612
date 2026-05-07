import { useState, useEffect, useRef } from "react";
import { Plus, Pencil, Trash2, RefreshCw, Loader2, X, Upload } from "lucide-react";
import { categoriesApi, uploadFile, type ApiCategory } from "@/lib/api";
import { toast } from "sonner";

const CAT_IMAGES = [
  "/cat-school.jpg", "/cat-backpacks.jpg", "/cat-professional.jpg",
  "/cat-safety.jpg", "/cat-hygiene.jpg", "/cat-shoes.jpg",
];

const EMPTY: Partial<ApiCategory> = {
  name: "", description: "", image: "/cat-school.jpg", sortOrder: 0,
};

export default function AdminCategories() {
  const [cats, setCats]       = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<ApiCategory | null>(null);
  const [form, setForm]         = useState<Partial<ApiCategory>>(EMPTY);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setCats(await categoriesApi.list());
    } catch {
      toast.error("Erro ao carregar categorias");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof ApiCategory, v: unknown) =>
    setForm((f) => ({ ...f, [k]: v }));

  const openNew  = () => { setEditing(null); setForm({ ...EMPTY }); setShowForm(true); };
  const openEdit = (c: ApiCategory) => { setEditing(c); setForm({ ...c }); setShowForm(true); };

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar esta categoria?")) return;
    try {
      await categoriesApi.delete(id);
      setCats((prev) => prev.filter((c) => c.id !== id));
      toast.success("Categoria eliminada");
    } catch {
      toast.error("Erro ao eliminar");
    }
  };

  const handleSave = async () => {
    if (!form.name?.trim()) { toast.error("Nome obrigatório"); return; }
    setSaving(true);
    try {
      if (editing) {
        await categoriesApi.update(editing.id, form);
        setCats((prev) => prev.map((c) => c.id === editing.id ? { ...c, ...form } as ApiCategory : c));
        toast.success("Categoria actualizada");
      } else {
        const { id, slug } = await categoriesApi.create(form);
        setCats((prev) => [...prev, { id, slug, name: form.name!, description: form.description || "", image: form.image || "/cat-school.jpg", sortOrder: form.sortOrder ?? 0 }]);
        toast.success("Categoria adicionada");
      }
      setShowForm(false);
    } catch {
      toast.error("Erro ao guardar");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadFile(file);
      set("image", url);
      toast.success("Imagem enviada");
    } catch {
      toast.error("Erro no upload");
    } finally {
      setUploading(false);
      if (uploadRef.current) uploadRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Categorias</h1>
          <p className="text-xs text-gray-400">{cats.length} categorias</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-400 hover:text-gray-700">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 transition-colors"
          >
            <Plus size={13} /> Nova Categoria
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={22} className="animate-spin text-gray-300" />
        </div>
      ) : cats.length === 0 ? (
        <div className="py-16 text-center text-gray-400 bg-white rounded-xl border border-gray-100">
          <p className="text-sm font-semibold mb-1">Sem categorias ainda</p>
          <p className="text-xs">Cria a primeira categoria para organizar os produtos</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cats.map((c) => (
            <div key={c.id} className="bg-white rounded-xl overflow-hidden border border-gray-100 group">
              <div className="aspect-video relative overflow-hidden">
                <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
                  <span className="text-white font-black text-sm leading-tight">{c.name}</span>
                  <span className="text-[10px] font-bold text-white/70 bg-black/30 px-2 py-0.5 rounded-full">
                    /{c.slug}
                  </span>
                </div>
              </div>
              <div className="px-3 py-2.5">
                {c.description && (
                  <p className="text-[10px] text-gray-400 line-clamp-1 mb-2">{c.description}</p>
                )}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(c)}
                    className="flex items-center gap-1 flex-1 justify-center py-1.5 rounded-lg text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    <Pencil size={11} /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="flex items-center gap-1 flex-1 justify-center py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={11} /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── MODAL ─────────────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <p className="text-sm font-black text-gray-900">
                {editing ? "Editar Categoria" : "Nova Categoria"}
              </p>
              <button onClick={() => setShowForm(false)} className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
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
                  placeholder="Ex: Escolar"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Descrição</label>
                <input
                  value={form.description || ""}
                  onChange={(e) => set("description", e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                  placeholder="Uniformes e material escolar"
                />
              </div>

              {/* Sort order */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Ordem de exibição</label>
                <input
                  type="number"
                  value={form.sortOrder ?? 0}
                  onChange={(e) => set("sortOrder", Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                  placeholder="0"
                />
              </div>

              {/* Image */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Imagem</label>
                <div className="flex items-start gap-3 mb-2">
                  {form.image && (
                    <img src={form.image} alt="" className="w-16 h-12 rounded-lg object-cover border border-gray-200 flex-shrink-0" />
                  )}
                  <div className="flex-1 space-y-1.5">
                    <input
                      value={form.image || ""}
                      onChange={(e) => set("image", e.target.value)}
                      className="w-full h-8 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                      placeholder="URL ou upload abaixo"
                    />
                    <button
                      type="button"
                      onClick={() => uploadRef.current?.click()}
                      disabled={uploading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-xs font-medium text-gray-500 hover:border-gray-400 transition-colors disabled:opacity-50"
                    >
                      {uploading ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
                      {uploading ? "A enviar..." : "Fazer upload"}
                    </button>
                    <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                  </div>
                </div>

                {/* Quick-pick imagens existentes */}
                <p className="text-[10px] text-gray-400 mb-1.5">Ou escolhe uma imagem existente:</p>
                <div className="flex gap-1.5 flex-wrap">
                  {CAT_IMAGES.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => set("image", img)}
                      className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all ${form.image === img ? "border-gray-900" : "border-transparent"}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-2 px-5 py-3.5 border-t border-gray-100">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 h-9 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {saving && <Loader2 size={12} className="animate-spin" />}
                {editing ? "Guardar alterações" : "Adicionar categoria"}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="px-4 h-9 rounded-lg border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50"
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
