import { useState, useRef } from "react";
import { Scissors, Layers, Building2, ChevronDown, ChevronUp, Upload, X, Check, Send, ImageIcon, Loader2, Package, Users } from "lucide-react";
import { toast } from "sonner";
import { customOrdersApi, uploadFile } from "@/lib/api";
import { SCHOOLS } from "@/lib/schools";
import { usePageTitle } from "@/lib/useSEO";

// ── Tipos de serviço ──────────────────────────────────────────────────────
const SERVICE_TYPES = [
  { id: "bordado",     label: "Bordado",       icon: Scissors,  desc: "Bordado em relevo no tecido" },
  { id: "estampagem",  label: "Estampagem",    icon: Layers,    desc: "Impressão direta no tecido" },
  { id: "institucional", label: "Pedido Institucional", icon: Building2, desc: "Uniformes para escola ou empresa" },
  { id: "massa",       label: "Pedido em Massa", icon: Users,    desc: "20+ peças com desconto" },
];

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-700",
  reviewing: "bg-blue-100 text-blue-700",
  approved:  "bg-green-100 text-green-700",
  done:      "bg-gray-100 text-gray-600",
  cancelled: "bg-red-100 text-red-600",
};
const STATUS_LABELS: Record<string, string> = {
  pending:   "Aguarda análise",
  reviewing: "Em análise",
  approved:  "Aprovado",
  done:      "Concluído",
  cancelled: "Cancelado",
};

type Step = "type" | "details" | "images" | "confirm" | "done";

interface FormData {
  type: string;
  name: string;
  phone: string;
  email: string;
  institution: string;
  description: string;
  quantity: number;
  images: string[];  // R2 URLs
}

const EMPTY_FORM: FormData = {
  type: "", name: "", phone: "", email: "",
  institution: "", description: "", quantity: 1, images: [],
};

export default function Personalizados() {
  usePageTitle("Personalizados");

  const [step, setStep] = useState<Step>("type");
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState("");

  // image upload state
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // school picker for institutional
  const [schoolSearch, setSchoolSearch] = useState("");
  const [institutionMode, setInstitutionMode] = useState<"school" | "manual">("school");

  const set = (k: keyof FormData, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  // ── Upload images ─────────────────────────────────────────────────────
  async function handleFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        const { url } = await uploadFile(file);
        uploaded.push(url);
      }
      set("images", [...form.images, ...uploaded].slice(0, 5));
      toast.success(`${uploaded.length} imagem(ns) carregada(s)`);
    } catch {
      toast.error("Erro ao carregar imagem");
    } finally {
      setUploading(false);
    }
  }

  // ── Submit ────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!form.name || !form.phone) {
      toast.error("Preenche o nome e o contacto");
      return;
    }
    setSubmitting(true);
    try {
      const { id } = await customOrdersApi.create({
        ...form,
        institution: institutionMode === "school" ? form.institution : form.institution,
      });
      setOrderId(id);
      setStep("done");
    } catch {
      toast.error("Erro ao enviar pedido. Tenta novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Validation per step ───────────────────────────────────────────────
  function canProceed(): boolean {
    if (step === "type")    return !!form.type;
    if (step === "details") return !!form.name && !!form.phone && form.quantity >= 1;
    if (step === "images")  return true; // optional
    if (step === "confirm") return true;
    return false;
  }

  const NEXT: Record<Step, Step> = { type: "details", details: "images", images: "confirm", confirm: "done", done: "done" };
  const PREV: Record<Step, Step | null> = { type: null, details: "type", images: "details", confirm: "images", done: null };

  // ── STEP: done ────────────────────────────────────────────────────────
  if (step === "done") {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-6 page-enter">
        <div className="w-20 h-20 rounded-3xl bg-[#EFF6FF] flex items-center justify-center">
          <Check size={36} className="text-[#1D4ED8]" strokeWidth={2.5} />
        </div>
        <div className="text-center">
          <p className="font-black text-xl mb-2">Pedido enviado!</p>
          <p className="text-sm text-gray-500 leading-relaxed">
            A nossa equipa vai analisar o pedido e entrar em contacto contigo em breve.
          </p>
          {orderId && (
            <p className="mt-3 text-[11px] font-mono text-gray-400">Ref: {orderId}</p>
          )}
        </div>
        <button
          onClick={() => { setForm(EMPTY_FORM); setStep("type"); setOrderId(""); }}
          className="px-6 py-3.5 bg-black text-white text-sm font-bold rounded-2xl"
        >
          NOVO PEDIDO
        </button>
      </div>
    );
  }

  return (
    <div className="pb-36 page-enter">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-lg font-black uppercase tracking-wide">Personalizados</h1>
        <p className="text-xs text-gray-400 mt-0.5">Bordados, estampagens e pedidos institucionais</p>
      </div>

      {/* Progress bar */}
      <div className="px-4 mb-4">
        <div className="flex gap-1.5">
          {(["type","details","images","confirm"] as Step[]).map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                ["type","details","images","confirm"].indexOf(step) >= i
                  ? "bg-[#1D4ED8]"
                  : "bg-[#EBEBEB]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="px-4 space-y-3">

        {/* ── STEP 1: Tipo de serviço ──────────────────────────────── */}
        {step === "type" && (
          <>
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-3">
              Que tipo de serviço precisas?
            </p>
            <div className="space-y-2">
              {SERVICE_TYPES.map(({ id, label, icon: Icon, desc }) => (
                <button
                  key={id}
                  onClick={() => set("type", id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border-2 transition-all text-left ${
                    form.type === id
                      ? "border-[#1D4ED8] bg-[#EFF6FF]"
                      : "border-[#EBEBEB] bg-white"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    form.type === id ? "bg-[#1D4ED8]" : "bg-[#F5F5F5]"
                  }`}>
                    <Icon size={18} className={form.type === id ? "text-white" : "text-gray-500"} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-black ${form.type === id ? "text-[#1D4ED8]" : "text-gray-800"}`}>{label}</p>
                    <p className="text-[11px] text-gray-400 font-medium">{desc}</p>
                  </div>
                  {form.type === id && (
                    <Check size={16} className="text-[#1D4ED8]" strokeWidth={3} />
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {/* ── STEP 2: Detalhes ─────────────────────────────────────── */}
        {step === "details" && (
          <>
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-3">
              Os teus dados
            </p>

            {/* Name */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Nome *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => set("name", e.target.value)}
                placeholder="O teu nome completo"
                className="w-full h-11 px-3.5 rounded-xl border border-[#EBEBEB] text-sm focus:outline-none focus:border-[#1D4ED8] bg-white"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Contacto *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => set("phone", e.target.value)}
                placeholder="+258 8X XXX XXXX"
                className="w-full h-11 px-3.5 rounded-xl border border-[#EBEBEB] text-sm focus:outline-none focus:border-[#1D4ED8] bg-white"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email (opcional)</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set("email", e.target.value)}
                placeholder="email@exemplo.com"
                className="w-full h-11 px-3.5 rounded-xl border border-[#EBEBEB] text-sm focus:outline-none focus:border-[#1D4ED8] bg-white"
              />
            </div>

            {/* Institution — escola ou manual */}
            {(form.type === "institucional" || form.type === "massa" || form.type === "bordado") && (
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Escola / Instituição
                </label>
                <div className="rounded-2xl border border-[#EBEBEB] overflow-hidden">
                  {/* Tabs */}
                  <div className="flex border-b border-[#EBEBEB]">
                    <button
                      onClick={() => setInstitutionMode("school")}
                      className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors ${
                        institutionMode === "school"
                          ? "text-[#1D4ED8] border-b-2 border-[#1D4ED8] bg-[#EFF6FF]"
                          : "text-gray-400 bg-white"
                      }`}
                    >
                      Escolher Escola
                    </button>
                    <button
                      onClick={() => setInstitutionMode("manual")}
                      className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors ${
                        institutionMode === "manual"
                          ? "text-[#1D4ED8] border-b-2 border-[#1D4ED8] bg-[#EFF6FF]"
                          : "text-gray-400 bg-white"
                      }`}
                    >
                      Escrever
                    </button>
                  </div>

                  {institutionMode === "school" ? (
                    <div className="p-3">
                      <div className="relative mb-2">
                        <input
                          type="text"
                          placeholder="Pesquisar escola..."
                          value={schoolSearch}
                          onChange={e => setSchoolSearch(e.target.value)}
                          className="w-full h-9 pl-3 pr-8 rounded-xl border border-[#EBEBEB] text-xs focus:outline-none focus:border-[#1D4ED8] bg-[#FAFAFA]"
                        />
                        {schoolSearch && (
                          <button onClick={() => setSchoolSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                            <X size={12} className="text-gray-400" />
                          </button>
                        )}
                      </div>
                      <div className="max-h-44 overflow-y-auto space-y-0.5">
                        {SCHOOLS.filter(s => s.toLowerCase().includes(schoolSearch.toLowerCase())).map(school => (
                          <button
                            key={school}
                            onClick={() => { set("institution", school); setSchoolSearch(""); }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                              form.institution === school
                                ? "bg-[#1D4ED8] text-white font-bold"
                                : "hover:bg-[#F5F5F5] text-gray-700 font-medium"
                            }`}
                          >
                            <span>{school}</span>
                            {form.institution === school && <Check size={12} strokeWidth={3} />}
                          </button>
                        ))}
                        {SCHOOLS.filter(s => s.toLowerCase().includes(schoolSearch.toLowerCase())).length === 0 && (
                          <p className="text-xs text-gray-400 text-center py-3">Nenhuma escola encontrada</p>
                        )}
                      </div>
                      {form.institution && (
                        <div className="mt-2 flex items-center gap-2 bg-[#EFF6FF] rounded-xl px-3 py-2">
                          <Check size={12} className="text-[#1D4ED8]" strokeWidth={3} />
                          <span className="text-xs font-bold text-[#1D4ED8] flex-1">{form.institution}</span>
                          <button onClick={() => set("institution", "")}><X size={12} className="text-[#1D4ED8]" /></button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3">
                      <input
                        type="text"
                        placeholder="Ex: Escola Secundária Josina Machel..."
                        value={form.institution}
                        onChange={e => set("institution", e.target.value)}
                        maxLength={80}
                        className="w-full h-10 px-3 rounded-xl border border-[#EBEBEB] text-xs focus:outline-none focus:border-[#1D4ED8] bg-[#FAFAFA]"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Descrição do pedido *
              </label>
              <textarea
                value={form.description}
                onChange={e => set("description", e.target.value)}
                placeholder="Descreve o que precisas: tipo de peça, cor, texto do bordado, localização na peça..."
                rows={4}
                maxLength={500}
                className="w-full px-3.5 py-3 rounded-xl border border-[#EBEBEB] text-sm focus:outline-none focus:border-[#1D4ED8] bg-white resize-none leading-relaxed"
              />
              <p className="text-[10px] text-gray-400 text-right mt-1">{form.description.length}/500</p>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Quantidade de peças</label>
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border border-[#EBEBEB] w-fit">
                <button
                  onClick={() => set("quantity", Math.max(1, form.quantity - 1))}
                  className="w-7 h-7 rounded-lg bg-[#F5F5F5] flex items-center justify-center font-bold text-gray-600"
                >−</button>
                <span className="text-sm font-black w-8 text-center">{form.quantity}</span>
                <button
                  onClick={() => set("quantity", form.quantity + 1)}
                  className="w-7 h-7 rounded-lg bg-[#F5F5F5] flex items-center justify-center font-bold text-gray-600"
                >+</button>
              </div>
              {form.quantity >= 20 && (
                <p className="text-[11px] text-[#1D4ED8] font-bold mt-1.5">
                  ✓ Elegível para desconto de quantidade
                </p>
              )}
            </div>
          </>
        )}

        {/* ── STEP 3: Imagens de referência ────────────────────────── */}
        {step === "images" && (
          <>
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-1">
              Imagens de referência
            </p>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Envia até 5 imagens — esboço do bordado/estampagem, logo da escola, ou como queres que fique o produto.
            </p>

            {/* Upload zone */}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading || form.images.length >= 5}
              className={`w-full border-2 border-dashed rounded-2xl py-8 flex flex-col items-center gap-2 transition-colors ${
                form.images.length >= 5
                  ? "border-gray-200 bg-gray-50 opacity-50"
                  : "border-[#EBEBEB] bg-white hover:border-[#1D4ED8] hover:bg-[#EFF6FF]"
              }`}
            >
              {uploading ? (
                <Loader2 size={28} className="text-[#1D4ED8] animate-spin" />
              ) : (
                <Upload size={28} className="text-gray-300" />
              )}
              <p className="text-sm font-bold text-gray-500">
                {uploading ? "A carregar..." : form.images.length >= 5 ? "Máximo atingido" : "Toca para adicionar imagens"}
              </p>
              <p className="text-[11px] text-gray-400">{form.images.length}/5 imagens</p>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={e => handleFiles(e.target.files)}
            />

            {/* Preview grid */}
            {form.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                {form.images.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-[#F0F0F0]">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => set("images", form.images.filter((_, j) => j !== i))}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center"
                    >
                      <X size={11} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {form.images.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-2">
                Podes avançar sem imagens — descreve o pedido no passo anterior.
              </p>
            )}
          </>
        )}

        {/* ── STEP 4: Confirmação ──────────────────────────────────── */}
        {step === "confirm" && (
          <>
            <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-3">
              Confirmar pedido
            </p>

            <div className="rounded-2xl border border-[#EBEBEB] overflow-hidden divide-y divide-[#F5F5F5]">
              {[
                { label: "Serviço", value: SERVICE_TYPES.find(s => s.id === form.type)?.label || form.type },
                { label: "Nome", value: form.name },
                { label: "Contacto", value: form.phone },
                form.email ? { label: "Email", value: form.email } : null,
                form.institution ? { label: "Instituição", value: form.institution } : null,
                { label: "Quantidade", value: `${form.quantity} peça(s)` },
              ].filter(Boolean).map((row) => (
                <div key={row!.label} className="flex items-start justify-between px-4 py-3">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{row!.label}</span>
                  <span className="text-xs font-bold text-gray-800 text-right max-w-[60%]">{row!.value}</span>
                </div>
              ))}
              {form.description && (
                <div className="px-4 py-3">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Descrição</p>
                  <p className="text-xs text-gray-700 leading-relaxed">{form.description}</p>
                </div>
              )}
              {form.images.length > 0 && (
                <div className="px-4 py-3">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Imagens</p>
                  <div className="flex gap-2">
                    {form.images.map((url, i) => (
                      <div key={i} className="w-14 h-14 rounded-xl overflow-hidden bg-[#F0F0F0]">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-400 leading-relaxed mt-2">
              Após o envio, a nossa equipa entra em contacto para confirmar detalhes, prazo e preço.
            </p>
          </>
        )}
      </div>

      {/* ── Fixed bottom nav ──────────────────────────────────────────── */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-40 bg-white px-4 pt-3 w-full"
        style={{
          maxWidth: 480,
          bottom: "calc(56px + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid #EBEBEB",
          paddingBottom: 12,
        }}
      >
        <div className={`flex gap-2 ${PREV[step] ? "" : "justify-end"}`}>
          {PREV[step] && (
            <button
              onClick={() => setStep(PREV[step]!)}
              className="flex-1 py-3.5 rounded-2xl border-2 border-[#EBEBEB] text-sm font-bold text-gray-700"
            >
              Voltar
            </button>
          )}
          {step !== "confirm" ? (
            <button
              onClick={() => canProceed() && setStep(NEXT[step])}
              disabled={!canProceed()}
              className="flex-1 py-3.5 rounded-2xl bg-black text-white text-sm font-bold disabled:opacity-40 transition-opacity"
            >
              Continuar
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3.5 rounded-2xl bg-[#1D4ED8] text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {submitting ? "A enviar..." : "ENVIAR PEDIDO"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
