import { useState, useEffect, useRef } from "react";
import { settingsApi, type SiteSettings, uploadFile } from "@/lib/api";
import { toast } from "sonner";
import {
  Loader2, Save, Upload, Eye, Plus, Trash2, Pencil, X,
  Image, Video, Clock, Palette, Type, Store, Truck,
  RefreshCw, ChevronDown, ChevronUp, Monitor,
} from "lucide-react";
import type { HeroSlide } from "./index";

// ─────────────────────────────────────────────────────────────────────────
// TYPES & CONSTANTS
// ─────────────────────────────────────────────────────────────────────────

const DEFAULT_SLIDE: HeroSlide = {
  image: "/hero-student.jpg",
  badge: "",
  title: "Novo Slide",
  sub: "",
  ctaLabel: "VER PRODUTOS",
  ctaHref: "/produtos",
};

const QUICK_THEMES = [
  { name: "Azul Clássico",   accent: "#1D4ED8", light: "#EFF6FF", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Verde Natureza",  accent: "#16A34A", light: "#F0FDF4", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Vermelho Bold",   accent: "#DC2626", light: "#FEF2F2", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Roxo Premium",    accent: "#7C3AED", light: "#F5F3FF", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Preto Elegante",  accent: "#111111", light: "#F3F4F6", bg: "#FFFFFF", primary: "#0A0A0A", card: "#FAFAFA", border: "#E5E7EB" },
  { name: "Laranja Energia", accent: "#EA580C", light: "#FFF7ED", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Rosa Moderno",    accent: "#DB2777", light: "#FDF2F8", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
  { name: "Teal Fresco",     accent: "#0D9488", light: "#F0FDFA", bg: "#F7F7F7", primary: "#0A0A0A", card: "#FFFFFF", border: "#EBEBEB" },
];

const COLOR_FIELDS = [
  { key: "site_accent",       label: "Cor Accent (botões, links)",    desc: "Cor principal de destaque" },
  { key: "site_accent_light", label: "Accent Clara (fundos leves)",   desc: "Versão clara do accent" },
  { key: "site_primary",      label: "Cor do Texto Principal",        desc: "Cabeçalhos e texto escuro" },
  { key: "site_background",   label: "Fundo da App",                  desc: "Cor de fundo geral" },
  { key: "site_card",         label: "Fundo de Cartão",               desc: "Cards de produto, painéis" },
  { key: "site_border",       label: "Cor das Bordas",                desc: "Linhas divisórias" },
  { key: "site_nav_bg",       label: "Fundo do Nav",                  desc: "Navbar e bottom nav" },
  { key: "site_nav_text",     label: "Texto do Nav",                  desc: "Ícones e labels do nav" },
];

// ─────────────────────────────────────────────────────────────────────────
// HERO SLIDE EDITOR
// ─────────────────────────────────────────────────────────────────────────

function HeroSlidesEditor({
  settings, onChange,
}: { settings: SiteSettings; onChange: (slides: HeroSlide[]) => void }) {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [form, setForm] = useState<HeroSlide>(DEFAULT_SLIDE);
  const imgRef   = useRef<HTMLInputElement>(null);
  const vidRef   = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");

  useEffect(() => {
    try {
      const raw = settings.hero_slides;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) { setSlides(parsed); return; }
      }
    } catch {}
    setSlides([]);
  }, [settings.hero_slides]);

  const update = (next: HeroSlide[]) => { setSlides(next); onChange(next); };

  const openNew  = () => { setEditIdx(null); setForm({ ...DEFAULT_SLIDE }); };
  const openEdit = (i: number) => { setEditIdx(i); setForm({ ...slides[i] }); };

  const save = () => {
    if (!form.title.trim()) { toast.error("Título obrigatório"); return; }
    if (editIdx !== null) {
      const next = [...slides]; next[editIdx] = { ...form }; update(next);
    } else {
      update([...slides, { ...form }]);
    }
    setEditIdx(null); setForm(DEFAULT_SLIDE);
    toast.success("Slide guardado — clica Guardar para aplicar");
  };

  const remove = (i: number) => {
    update(slides.filter((_, idx) => idx !== i));
    if (editIdx === i) { setEditIdx(null); setForm(DEFAULT_SLIDE); }
  };

  const moveUp   = (i: number) => { if (i === 0) return; const n = [...slides]; [n[i-1], n[i]] = [n[i], n[i-1]]; update(n); };
  const moveDown = (i: number) => { if (i === slides.length-1) return; const n = [...slides]; [n[i], n[i+1]] = [n[i+1], n[i]]; update(n); };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadFile(file);
      setForm(f => ({ ...f, image: url }));
      toast.success(type === "video" ? "Vídeo enviado" : "Imagem enviada");
    } catch { toast.error("Erro no upload"); }
    finally { setUploading(false); if (imgRef.current) imgRef.current.value = ""; if (vidRef.current) vidRef.current.value = ""; }
  };

  const isFormOpen = editIdx !== null || form.title !== DEFAULT_SLIDE.title;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-gray-900">Slides do Hero</p>
          <p className="text-[10px] text-gray-400 mt-0.5">
            {slides.length > 0 ? `${slides.length} slide${slides.length > 1 ? "s" : ""}` : "A usar slides padrão"}
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-gray-900 hover:bg-gray-800"
        >
          <Plus size={12} /> Novo slide
        </button>
      </div>

      {/* Lista de slides */}
      {slides.length > 0 ? (
        <div className="space-y-2">
          {slides.map((s, i) => {
            const isVideo = s.image?.match(/\.(mp4|webm|mov)$/i);
            return (
              <div key={i} className="flex items-center gap-2.5 bg-gray-50 rounded-xl p-2.5">
                <div className="w-16 h-10 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-100">
                  {isVideo ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-800">
                      <Video size={14} className="text-white" />
                    </div>
                  ) : (
                    <img src={s.image} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-800 truncate">{s.title.replace(/\n/g, " ")}</p>
                  <p className="text-[10px] text-gray-400 truncate">{s.badge || s.sub || "—"}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => moveUp(i)} disabled={i === 0} className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-30">
                    <ChevronUp size={10} />
                  </button>
                  <button onClick={() => moveDown(i)} disabled={i === slides.length-1} className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-700 disabled:opacity-30">
                    <ChevronDown size={10} />
                  </button>
                  <button onClick={() => openEdit(i)} className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900">
                    <Pencil size={10} />
                  </button>
                  <button onClick={() => remove(i)} className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-red-400 hover:text-red-600">
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-5 text-center text-gray-400 bg-gray-50 rounded-xl">
          <p className="text-xs">Sem slides personalizados</p>
          <p className="text-[10px] mt-0.5">Adiciona slides para substituir os padrão</p>
        </div>
      )}

      {/* Formulário de edição */}
      {isFormOpen && (
        <div className="border border-blue-200 bg-blue-50/40 rounded-xl p-3 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-blue-700 uppercase tracking-wider">
              {editIdx !== null ? `Editar Slide #${editIdx + 1}` : "Novo Slide"}
            </p>
            <button onClick={() => { setEditIdx(null); setForm(DEFAULT_SLIDE); }} className="text-gray-400 hover:text-gray-700">
              <X size={13} />
            </button>
          </div>

          {/* Título e badge */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Título *</label>
              <textarea
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400 resize-none"
                placeholder={"Uniformes\nde Qualidade"}
              />
              <p className="text-[9px] text-gray-400 mt-0.5">Use Enter para quebra de linha</p>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Badge / Etiqueta</label>
              <input
                value={form.badge}
                onChange={(e) => setForm(f => ({ ...f, badge: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder="🔥 Promoção"
              />
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block mt-2">Subtítulo</label>
              <input
                value={form.sub}
                onChange={(e) => setForm(f => ({ ...f, sub: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder="Para escolas e empresas"
              />
            </div>
          </div>

          {/* CTA */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Texto do Botão</label>
              <input
                value={form.ctaLabel}
                onChange={(e) => setForm(f => ({ ...f, ctaLabel: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder="VER PRODUTOS"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Link do Botão</label>
              <input
                value={form.ctaHref}
                onChange={(e) => setForm(f => ({ ...f, ctaHref: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder="/produtos"
              />
            </div>
          </div>

          {/* Gradiente */}
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Gradiente de Sobreposição</label>
            <input
              value={form.gradient || ""}
              onChange={(e) => setForm(f => ({ ...f, gradient: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:border-gray-400"
              placeholder="linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 100%)"
            />
          </div>

          {/* Mídia */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Mídia de Fundo</label>
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setMediaType("image")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold transition-colors ${mediaType === "image" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"}`}
                >
                  <Image size={10} /> Imagem
                </button>
                <button
                  onClick={() => setMediaType("video")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold transition-colors ${mediaType === "video" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"}`}
                >
                  <Video size={10} /> Vídeo
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              {/* Preview */}
              <div className="w-20 h-14 rounded-lg border border-gray-200 bg-gray-100 flex-shrink-0 overflow-hidden">
                {form.image?.match(/\.(mp4|webm|mov)$/i) ? (
                  <video src={form.image} className="w-full h-full object-cover" muted playsInline />
                ) : form.image ? (
                  <img src={form.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Image size={16} />
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <input
                  value={form.image}
                  onChange={(e) => setForm(f => ({ ...f, image: e.target.value }))}
                  className="w-full h-8 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                  placeholder="URL ou faz upload abaixo"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => mediaType === "video" ? vidRef.current?.click() : imgRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-xs font-medium text-gray-500 hover:border-gray-500 transition-colors disabled:opacity-50"
                  >
                    {uploading ? <Loader2 size={10} className="animate-spin" /> : <Upload size={10} />}
                    {uploading ? "A enviar..." : `Upload ${mediaType === "video" ? "Vídeo" : "Imagem"}`}
                  </button>
                </div>
                {mediaType === "video" && (
                  <p className="text-[9px] text-gray-400">MP4 recomendado · máx 50MB · sem áudio</p>
                )}
              </div>
            </div>
            <input ref={imgRef} type="file" accept="image/*"       className="hidden" onChange={(e) => handleUpload(e, "image")} />
            <input ref={vidRef} type="file" accept="video/mp4,video/webm,video/mov" className="hidden" onChange={(e) => handleUpload(e, "video")} />
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={save} className="flex-1 h-8 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800">
              {editIdx !== null ? "Actualizar Slide" : "Adicionar Slide"}
            </button>
            <button
              onClick={() => { setEditIdx(null); setForm(DEFAULT_SLIDE); }}
              className="px-4 h-8 rounded-lg border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {slides.length > 0 && (
        <p className="text-[10px] text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
          ⚠️ Clica "Guardar todas as alterações" para aplicar
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// SECTION WRAPPER
// ─────────────────────────────────────────────────────────────────────────

function Section({
  icon: Icon, title, children,
}: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
      <div className="flex items-center gap-2 pb-1 border-b border-gray-50">
        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
          <Icon size={13} className="text-gray-700" />
        </div>
        <p className="text-xs font-bold text-gray-900">{title}</p>
      </div>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// LIVE COLOR PREVIEW
// ─────────────────────────────────────────────────────────────────────────

function LivePreview({ settings }: { settings: SiteSettings }) {
  const accent = settings.site_accent || "#1D4ED8";
  const bg     = settings.site_background || "#F7F7F7";
  const card   = settings.site_card || "#FFFFFF";
  const border = settings.site_border || "#EBEBEB";
  const primary = settings.site_primary || "#0A0A0A";
  const navBg  = settings.site_nav_bg || "#FFFFFF";

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200" style={{ background: bg }}>
      {/* Simulated navbar */}
      <div className="px-3 py-2 flex items-center gap-2" style={{ background: navBg, borderBottom: `1px solid ${border}` }}>
        <div className="w-5 h-5 rounded-md" style={{ background: accent }} />
        <p className="text-[10px] font-black" style={{ color: primary }}>ZERO GRAUS</p>
        <div className="ml-auto flex gap-1">
          {[1,2,3].map(i => <div key={i} className="w-8 h-1.5 rounded-full" style={{ background: border }} />)}
        </div>
      </div>
      {/* Simulated hero */}
      <div className="mx-3 mt-3 rounded-xl h-16 flex items-center px-4" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}99 100%)` }}>
        <div>
          <div className="w-12 h-1.5 rounded-full bg-white/80 mb-1.5" />
          <div className="w-20 h-2.5 rounded-full bg-white" />
        </div>
        <div className="ml-auto w-14 h-7 rounded-lg bg-white/90 flex items-center justify-center">
          <div className="w-8 h-1.5 rounded-full" style={{ background: accent }} />
        </div>
      </div>
      {/* Simulated product cards */}
      <div className="grid grid-cols-3 gap-2 p-3">
        {[1,2,3].map(i => (
          <div key={i} className="rounded-xl overflow-hidden border" style={{ background: card, borderColor: border }}>
            <div className="h-10" style={{ background: border }} />
            <div className="p-1.5 space-y-1">
              <div className="h-1.5 rounded-full w-3/4" style={{ background: border }} />
              <div className="h-2 rounded-full w-1/2" style={{ background: primary + "33" }} />
            </div>
          </div>
        ))}
      </div>
      {/* Simulated bottom nav */}
      <div className="flex justify-around items-center py-2 mx-3 mb-3 rounded-xl" style={{ background: navBg, border: `1px solid ${border}` }}>
        {[1,2,3,4].map(i => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <div className="w-4 h-4 rounded-md" style={{ background: i === 1 ? accent : border }} />
            <div className="w-6 h-1 rounded-full" style={{ background: border }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export default function AdminCustomization() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [logoFile, setLogoFile]       = useState<File | null>(null);

  const load = async () => {
    setLoading(true);
    try { setSettings(await settingsApi.get()); }
    catch { toast.error("Erro ao carregar configurações"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (key: string, value: string) => setSettings(s => ({ ...s, [key]: value }));

  const applyColors = (s: SiteSettings) => {
    const root = document.documentElement;
    if (s.site_accent)       root.style.setProperty("--accent",      s.site_accent);
    if (s.site_accent_light) root.style.setProperty("--accent-light", s.site_accent_light);
    if (s.site_primary)      root.style.setProperty("--primary",      s.site_primary);
    if (s.site_background)   root.style.setProperty("--background",   s.site_background);
    if (s.site_card)         root.style.setProperty("--card",         s.site_card);
    if (s.site_border)       root.style.setProperty("--border",       s.site_border);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (logoFile) {
        const { url } = await uploadFile(logoFile);
        settings["logo_url"] = url;
      }
      await settingsApi.update(settings);
      applyColors(settings);
      toast.success("Configurações guardadas ✓");
    } catch { toast.error("Erro ao guardar"); }
    finally { setSaving(false); }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setLogoFile(f);
    setLogoPreview(URL.createObjectURL(f));
  };

  const applyTheme = (t: typeof QUICK_THEMES[0]) => {
    set("site_accent",       t.accent);
    set("site_accent_light", t.light);
    set("site_background",   t.bg);
    set("site_primary",      t.primary);
    set("site_card",         t.card);
    set("site_border",       t.border);
    toast("Tema aplicado — clica Guardar para confirmar");
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 size={24} className="animate-spin text-gray-300" /></div>;
  }

  return (
    <div className="space-y-5 max-w-2xl pb-10">

      {/* ── HEADER ───────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-black text-gray-900">Personalização</h1>
          <p className="text-xs text-gray-400">Cores, conteúdo, hero e aparência da loja</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { applyColors(settings); window.open("/", "_blank"); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            <Eye size={12} /> Ver loja
          </button>
          <button
            onClick={handleSave} disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 disabled:opacity-60"
          >
            {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            Guardar
          </button>
        </div>
      </div>

      {/* ── LIVE PREVIEW ─────────────────────────────────────────── */}
      <Section icon={Monitor} title="Pré-visualização ao Vivo">
        <LivePreview settings={settings} />
        <p className="text-[10px] text-gray-400 text-center">Actualiza em tempo real enquanto ajustas as cores</p>
      </Section>

      {/* ── LOGO ─────────────────────────────────────────────────── */}
      <Section icon={Store} title="Logo & Identidade">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src={logoPreview || settings["logo_url"] || "/logo.png"} alt="" className="w-full h-full object-contain p-1" />
          </div>
          <div className="flex-1">
            <button
              onClick={() => logoRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-gray-300 text-xs font-medium text-gray-600 hover:border-gray-500 transition-colors"
            >
              <Upload size={12} /> Fazer upload do logo
            </button>
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
            <p className="text-[10px] text-gray-400 mt-1.5">PNG com fundo transparente · SVG recomendado</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-1">
          {[
            { key: "site_name",    label: "Nome da loja",   placeholder: "Zero Graus" },
            { key: "site_tagline", label: "Tagline",        placeholder: "Uniformes & Equipamentos" },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">{label}</label>
              <input
                value={settings[key] || ""}
                onChange={(e) => set(key, e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ── TEMAS RÁPIDOS ────────────────────────────────────────── */}
      <Section icon={Palette} title="Temas Rápidos">
        <div className="grid grid-cols-4 gap-2">
          {QUICK_THEMES.map(t => (
            <button
              key={t.name}
              onClick={() => applyTheme(t)}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-gray-200 hover:border-gray-400 transition-all group"
            >
              <div className="flex gap-0.5">
                <div className="w-4 h-4 rounded-full border border-gray-200" style={{ background: t.accent }} />
                <div className="w-4 h-4 rounded-full border border-gray-200" style={{ background: t.bg }} />
              </div>
              <p className="text-[9px] font-semibold text-gray-600 group-hover:text-gray-900 text-center leading-tight">{t.name}</p>
            </button>
          ))}
        </div>
        <p className="text-[10px] text-gray-400">Clica num tema para aplicar as cores — ajusta depois se necessário.</p>
      </Section>

      {/* ── CORES INDIVIDUAIS ────────────────────────────────────── */}
      <Section icon={Palette} title="Cores Individuais">
        <div className="space-y-2.5">
          {COLOR_FIELDS.map(({ key, label, desc }) => (
            <div key={key} className="flex items-center gap-3">
              <input
                type="color"
                value={settings[key] || "#888888"}
                onChange={(e) => set(key, e.target.value)}
                className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800">{label}</p>
                <p className="text-[10px] text-gray-400">{desc}</p>
              </div>
              <input
                type="text"
                value={settings[key] || ""}
                onChange={(e) => set(key, e.target.value.startsWith("#") ? e.target.value : "#" + e.target.value.replace("#",""))}
                className="w-24 h-8 px-2 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:border-gray-400 uppercase text-center"
                placeholder="#000000"
                maxLength={7}
              />
            </div>
          ))}
        </div>
        <div className="p-2.5 bg-blue-50 rounded-lg">
          <p className="text-[10px] text-blue-700 font-medium">
            💡 A pré-visualização ao topo actualiza em tempo real enquanto alteras as cores.
          </p>
        </div>
      </Section>

      {/* ── TIPOGRAFIA & ESTILO ───────────────────────────────────── */}
      <Section icon={Type} title="Tipografia & Estilo">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Raio de Canto (px)</label>
            <input
              type="range" min="0" max="24" step="2"
              value={parseInt(settings.site_radius || "12")}
              onChange={(e) => set("site_radius", e.target.value)}
              className="w-full"
            />
            <p className="text-[10px] text-gray-400 mt-1 text-center">{settings.site_radius || "12"}px</p>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Tamanho Base Fonte</label>
            <select
              value={settings.site_font_size || "14"}
              onChange={(e) => set("site_font_size", e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none"
            >
              <option value="12">12px — Compacto</option>
              <option value="13">13px — Pequeno</option>
              <option value="14">14px — Padrão</option>
              <option value="15">15px — Médio</option>
              <option value="16">16px — Confortável</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Sombras de Cartão</label>
            <select
              value={settings.site_shadows || "sm"}
              onChange={(e) => set("site_shadows", e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none"
            >
              <option value="none">Sem sombras — Flat</option>
              <option value="sm">Subtil</option>
              <option value="md">Médias</option>
              <option value="lg">Pronunciadas</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Animações</label>
            <select
              value={settings.site_animations || "on"}
              onChange={(e) => set("site_animations", e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none"
            >
              <option value="on">Activadas</option>
              <option value="reduced">Reduzidas</option>
              <option value="off">Desactivadas</option>
            </select>
          </div>
        </div>
      </Section>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <Section icon={Image} title="Banner Principal (Hero)">
        {/* Intervalo do carrossel */}
        <div>
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
            <Clock size={10} /> Tempo por slide (segundos)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range" min="2" max="15" step="0.5"
              value={parseFloat(settings.hero_interval || "5.5")}
              onChange={(e) => set("hero_interval", e.target.value)}
              className="flex-1"
            />
            <div className="w-16 h-8 rounded-lg border border-gray-200 flex items-center justify-center">
              <span className="text-xs font-bold text-gray-800">{parseFloat(settings.hero_interval || "5.5").toFixed(1)}s</span>
            </div>
          </div>
          <div className="flex justify-between text-[9px] text-gray-400 mt-0.5">
            <span>2s (rápido)</span>
            <span>15s (lento)</span>
          </div>
        </div>

        {/* Altura do hero */}
        <div>
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 block">Altura do Banner (px)</label>
          <div className="flex items-center gap-3">
            <input
              type="range" min="160" max="380" step="10"
              value={parseInt(settings.hero_height || "230")}
              onChange={(e) => set("hero_height", e.target.value)}
              className="flex-1"
            />
            <div className="w-16 h-8 rounded-lg border border-gray-200 flex items-center justify-center">
              <span className="text-xs font-bold text-gray-800">{settings.hero_height || "230"}px</span>
            </div>
          </div>
        </div>

        <HeroSlidesEditor settings={settings} onChange={(s) => set("hero_slides", JSON.stringify(s))} />
      </Section>

      {/* ── INFORMAÇÕES DA LOJA ───────────────────────────────────── */}
      <Section icon={Store} title="Informações da Loja">
        <div className="space-y-3">
          {[
            { key: "address",       label: "Morada",            type: "text",  placeholder: "Maputo, Moçambique" },
            { key: "email_contact", label: "Email de contacto", type: "email", placeholder: "info@zerograus.co.mz" },
            { key: "whatsapp",      label: "WhatsApp",          type: "text",  placeholder: "+258 84 XXX XXXX" },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">{label}</label>
              <input
                type={type}
                value={settings[key] || ""}
                onChange={(e) => set(key, e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ── TEXTOS DA HOMEPAGE ────────────────────────────────────── */}
      <Section icon={Type} title="Textos da Página Principal">
        <div className="space-y-3">
          {[
            { key: "hero_title",    label: "Título do hero (linha 1)",   placeholder: "Uniformes" },
            { key: "hero_title_2",  label: "Título do hero (linha 2)",   placeholder: "de Qualidade" },
            { key: "hero_subtitle", label: "Subtítulo do hero",          placeholder: "Para escolas e empresas" },
            { key: "hero_badge",    label: "Badge do hero (padrão)",     placeholder: "🎒 Volta às Aulas 2026" },
            { key: "hero_cta",      label: "Texto do botão CTA",         placeholder: "VER PRODUTOS" },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">{label}</label>
              <input
                value={settings[key] || ""}
                onChange={(e) => set(key, e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ── ENTREGAS ─────────────────────────────────────────────── */}
      <Section icon={Truck} title="Entregas & Preços">
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: "currency",                label: "Moeda",                   type: "text",   placeholder: "MT" },
            { key: "delivery_fee",            label: "Taxa de entrega",         type: "number", placeholder: "150" },
            { key: "free_delivery_threshold", label: "Grátis acima de",         type: "number", placeholder: "2000" },
            { key: "min_order",               label: "Encomenda mínima (MT)",   type: "number", placeholder: "0" },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">{label}</label>
              <input
                type={type}
                value={settings[key] || ""}
                onChange={(e) => set(key, e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>
        <div>
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Mensagem de Entrega</label>
          <input
            value={settings.delivery_message || ""}
            onChange={(e) => set("delivery_message", e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
            placeholder="Entrega em Maputo e arredores em 24-48h"
          />
        </div>
      </Section>

      {/* ── AVANÇADO ─────────────────────────────────────────────── */}
      <Section icon={RefreshCw} title="Avançado">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Modo de Manutenção</label>
              <select
                value={settings.maintenance_mode || "off"}
                onChange={(e) => set("maintenance_mode", e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none"
              >
                <option value="off">Desactivado</option>
                <option value="on">Activado</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Encomendas</label>
              <select
                value={settings.orders_enabled || "on"}
                onChange={(e) => set("orders_enabled", e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none"
              >
                <option value="on">Abertas</option>
                <option value="off">Suspensas</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Mensagem de Manutenção</label>
            <input
              value={settings.maintenance_message || ""}
              onChange={(e) => set("maintenance_message", e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
              placeholder="Estamos em manutenção. Voltamos em breve."
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">URL de Analytics (opcional)</label>
            <input
              value={settings.analytics_url || ""}
              onChange={(e) => set("analytics_url", e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:border-gray-400"
              placeholder="https://plausible.io/zerograus.co.mz"
            />
          </div>
        </div>
      </Section>

      {/* ── SAVE BUTTON ──────────────────────────────────────────── */}
      <div className="flex justify-end">
        <button
          onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-black hover:bg-gray-800 disabled:opacity-60"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          Guardar todas as alterações
        </button>
      </div>
    </div>
  );
}
