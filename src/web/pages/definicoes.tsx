import { useState } from "react";
import { useLocation } from "wouter";
import {
  ChevronRight, ChevronLeft,
  MapPin, HelpCircle, Phone, FileText, Shield, Bell,
  Globe, Star, Check, X,
} from "lucide-react";

// ── Language context (simple global state) ──────────────────────────────────
export type Lang = "pt" | "en";
const LANG_KEY = "zg_lang";

export function getLang(): Lang {
  return (localStorage.getItem(LANG_KEY) as Lang) || "pt";
}
export function setLang(l: Lang) {
  localStorage.setItem(LANG_KEY, l);
  window.dispatchEvent(new Event("zg_lang_change"));
}

// ── Sub-page components ──────────────────────────────────────────────────────

function BackHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="bg-white px-4 pt-5 pb-4 border-b border-[#EBEBEB] flex items-center gap-3 sticky top-0 z-10">
      <button
        onClick={onBack}
        className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F7F7F7] active:bg-gray-200 transition-colors"
      >
        <ChevronLeft size={20} strokeWidth={2.5} />
      </button>
      <h2 className="font-bold text-base text-black">{title}</h2>
    </div>
  );
}

function PageIdioma({ onBack }: { onBack: () => void }) {
  const [current, setCurrent] = useState<Lang>(getLang());

  function select(l: Lang) {
    setCurrent(l);
    setLang(l);
  }

  const langs = [
    { code: "pt" as Lang, label: "Português", flag: "🇵🇹", desc: "Portugal / Moçambique" },
    { code: "en" as Lang, label: "English", flag: "🇬🇧", desc: "United Kingdom / USA" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Idioma" onBack={onBack} />
      <div className="px-4 pt-5">
        <div className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden">
          {langs.map((l, i) => (
            <button
              key={l.code}
              onClick={() => select(l.code)}
              className={`w-full flex items-center gap-4 px-4 py-4 text-left transition-colors active:bg-gray-50 ${
                i < langs.length - 1 ? "border-b border-[#F2F2F2]" : ""
              }`}
            >
              <span className="text-2xl">{l.flag}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-black">{l.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{l.desc}</p>
              </div>
              {current === l.code && (
                <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center">
                  <Check size={13} strokeWidth={3} className="text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3 px-1">
          {current === "pt" ? "A aplicação está em Português." : "The app is currently in English. Full translation coming soon."}
        </p>
      </div>
    </div>
  );
}

function PageNotificacoes({ onBack }: { onBack: () => void }) {
  const [prefs, setPrefs] = useState({
    encomendas: true,
    promocoes: false,
    novidades: true,
    entregas: true,
  });
  const toggle = (k: keyof typeof prefs) => setPrefs((p) => ({ ...p, [k]: !p[k] }));

  const items = [
    { key: "encomendas" as const, label: "Estado das encomendas", desc: "Confirmação, envio e entrega" },
    { key: "entregas" as const, label: "Atualizações de entrega", desc: "Transportadora e rastreio" },
    { key: "promocoes" as const, label: "Promoções e descontos", desc: "Ofertas especiais e saldos" },
    { key: "novidades" as const, label: "Novos produtos", desc: "Quando chegam novidades à loja" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Notificações" onBack={onBack} />
      <div className="px-4 pt-5">
        <div className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden">
          {items.map((item, i) => (
            <div
              key={item.key}
              className={`flex items-center gap-3 px-4 py-3.5 ${i < items.length - 1 ? "border-b border-[#F2F2F2]" : ""}`}
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-black">{item.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
              </div>
              <button
                onClick={() => toggle(item.key)}
                className={`w-11 h-6 rounded-full transition-colors relative ${prefs[item.key] ? "bg-black" : "bg-gray-200"}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${prefs[item.key] ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PageEnderecos({ onBack }: { onBack: () => void }) {
  const [addresses] = useState([
    { id: 1, label: "Casa", line1: "Rua das Flores, 123", line2: "Maputo, Moçambique" },
  ]);
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Endereços de entrega" onBack={onBack} />
      <div className="px-4 pt-5 space-y-3">
        {addresses.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] flex items-center justify-center shrink-0 mt-0.5">
              <MapPin size={15} className="text-black" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-black">{a.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{a.line1}</p>
              <p className="text-xs text-gray-400">{a.line2}</p>
            </div>
          </div>
        ))}

        {showForm ? (
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-4 space-y-3">
            <p className="text-sm font-bold text-black">Novo endereço</p>
            {["Designação (ex: Casa)", "Rua e número", "Cidade", "País"].map((ph) => (
              <input key={ph} placeholder={ph} className="w-full h-11 px-3 rounded-xl border border-[#EBEBEB] text-sm focus:outline-none focus:border-black" />
            ))}
            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)} className="flex-1 h-11 rounded-xl border border-[#EBEBEB] text-sm font-semibold text-gray-500">Cancelar</button>
              <button onClick={() => setShowForm(false)} className="flex-1 h-11 rounded-xl bg-black text-white text-sm font-semibold">Guardar</button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full h-12 rounded-2xl border-2 border-dashed border-gray-200 text-sm font-semibold text-gray-400 flex items-center justify-center gap-2"
          >
            + Adicionar endereço
          </button>
        )}
      </div>
    </div>
  );
}

function PageAvaliacoes({ onBack }: { onBack: () => void }) {
  const [stars, setStars] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Avaliações e sugestões" onBack={onBack} />
      <div className="px-4 pt-5">
        {sent ? (
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-8 flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
              <Check size={24} className="text-green-600" strokeWidth={2.5} />
            </div>
            <p className="font-bold text-black">Obrigado pelo teu feedback!</p>
            <p className="text-sm text-gray-400">A tua opinião ajuda-nos a melhorar.</p>
            <button onClick={() => { setSent(false); setStars(0); setText(""); }} className="mt-2 text-xs text-gray-400 underline">Enviar outra</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-5 space-y-4">
            <p className="text-sm font-bold text-black">Como avalias a Zero Graus?</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onMouseEnter={() => setHovered(s)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setStars(s)}
                  className="text-2xl transition-transform active:scale-90"
                >
                  <Star
                    size={28}
                    className={(hovered || stars) >= s ? "fill-[#1D4ED8] text-[#1D4ED8]" : "text-gray-200 fill-gray-200"}
                  />
                </button>
              ))}
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Conta-nos a tua experiência ou deixa uma sugestão..."
              rows={4}
              className="w-full px-3 py-3 rounded-xl border border-[#EBEBEB] text-sm resize-none focus:outline-none focus:border-black"
            />
            <button
              disabled={!stars}
              onClick={() => setSent(true)}
              className="w-full h-12 rounded-xl bg-black text-white text-sm font-semibold disabled:opacity-30 transition-opacity"
            >
              Enviar avaliação
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function PageAjuda({ onBack }: { onBack: () => void }) {
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    { q: "Como sei o estado da minha encomenda?", a: "Após enviar o pedido pelo WhatsApp, a nossa equipa entra em contacto para confirmar e informar sobre a entrega." },
    { q: "Quais são os prazos de entrega?", a: "Entrega normal: 3-5 dias úteis em Maputo. Interior do país: 5-10 dias úteis." },
    { q: "Posso trocar ou devolver um produto?", a: "Sim. Tens 14 dias após receção para solicitar troca ou devolução. Contacta-nos via WhatsApp ou email." },
    { q: "Como faço uma encomenda em grande quantidade?", a: "Para encomendas escolares ou corporativas, contacta-nos diretamente pelo WhatsApp para orçamento personalizado." },
    { q: "Quais os meios de pagamento aceites?", a: "Aceitamos M-Pesa, e-Mola, transferência bancária e pagamento na entrega (Maputo)." },
    { q: "Como personalizo os uniformes?", a: "Bordados, serigrafias e logos podem ser adicionados. Envia o teu ficheiro via WhatsApp para orçamento." },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Ajuda / FAQ" onBack={onBack} />
      <div className="px-4 pt-5 space-y-2">
        {faqs.map((f, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center gap-3 px-4 py-4 text-left"
            >
              <span className="flex-1 text-sm font-semibold text-black">{f.q}</span>
              <ChevronRight
                size={16}
                className={`text-gray-300 transition-transform ${open === i ? "rotate-90" : ""}`}
                strokeWidth={2}
              />
            </button>
            {open === i && (
              <div className="px-4 pb-4">
                <p className="text-sm text-gray-500 leading-relaxed">{f.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PageTermos({ onBack }: { onBack: () => void }) {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Termos e condições" onBack={onBack} />
      <div className="px-4 pt-5">
        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 space-y-4 text-sm text-gray-600 leading-relaxed">
          <div>
            <p className="font-bold text-black mb-1">1. Identificação</p>
            <p>Zero Graus Serviços, EI — empresa sediada em Moçambique, dedicada à prestação de serviços e comercialização de uniformes profissionais e escolares.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">2. Encomendas</p>
            <p>Ao confirmar uma encomenda, o cliente aceita os presentes termos. As encomendas estão sujeitas a disponibilidade de stock.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">3. Preços</p>
            <p>Todos os preços são apresentados em Meticais (MT) e incluem os impostos aplicáveis.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">4. Devoluções</p>
            <p>O cliente tem 14 dias após a receção do produto para solicitar devolução, desde que o artigo esteja nas condições originais.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">
              {/* O "5" é o gatinho escondido — parece texto normal */}
              <button
                onClick={() => navigate("/admin/login")}
                className="select-none cursor-default focus:outline-none"
                aria-hidden="true"
                tabIndex={-1}
                style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit" }}
              >
                🐱
              </button>
              . Contacto
            </p>
            <p>Para esclarecimentos: info@zerograus.co.mz ou WhatsApp +258 84 830 4000.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PagePrivacidade({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      <BackHeader title="Política de privacidade" onBack={onBack} />
      <div className="px-4 pt-5">
        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 space-y-4 text-sm text-gray-600 leading-relaxed">
          <div>
            <p className="font-bold text-black mb-1">Dados recolhidos</p>
            <p>Recolhemos apenas os dados necessários para processar encomendas: nome, morada, email e contacto telefónico.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">Utilização dos dados</p>
            <p>Os dados são usados exclusivamente para processamento de encomendas, comunicação sobre entrega e suporte ao cliente.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">Partilha com terceiros</p>
            <p>Não partilhamos dados pessoais com terceiros, exceto transportadoras necessárias para a entrega das encomendas.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">Os teus direitos</p>
            <p>Podes solicitar a consulta, correção ou eliminação dos teus dados pessoais a qualquer momento.</p>
          </div>
          <div>
            <p className="font-bold text-black mb-1">Contacto</p>
            <p>privacidade@zerograus.co.mz</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Definições page ─────────────────────────────────────────────────────

type SubPage = "idioma" | "notificacoes" | "enderecos" | "avaliacoes" | "ajuda" | "termos" | "privacidade" | null;

interface SettingsRow {
  icon: React.ElementType;
  label: string;
  sub?: SubPage;
  href?: string;
  value?: string;
}

interface SettingsSection {
  title: string;
  rows: SettingsRow[];
}

export default function Definicoes() {
  const [, navigate] = useLocation();
  const [sub, setSub] = useState<SubPage>(null);
  const [lang] = useState<Lang>(getLang());

  const sections: SettingsSection[] = [
    {
      title: lang === "pt" ? "Encomendas" : "Orders",
      rows: [
        { icon: MapPin, label: lang === "pt" ? "Endereços de entrega" : "Delivery addresses", sub: "enderecos" },
      ],
    },
    {
      title: lang === "pt" ? "Preferências" : "Preferences",
      rows: [
        { icon: Bell, label: lang === "pt" ? "Notificações" : "Notifications", sub: "notificacoes" },
        { icon: Globe, label: lang === "pt" ? "Idioma" : "Language", value: lang === "pt" ? "Português" : "English", sub: "idioma" },
      ],
    },
    {
      title: lang === "pt" ? "Suporte" : "Support",
      rows: [
        { icon: Phone, label: lang === "pt" ? "Contacto" : "Contact", href: "/contacto" },
        { icon: Star, label: lang === "pt" ? "Avaliações e sugestões" : "Ratings & feedback", sub: "avaliacoes" },
        { icon: HelpCircle, label: lang === "pt" ? "Ajuda / FAQ" : "Help / FAQ", sub: "ajuda" },
      ],
    },
    {
      title: lang === "pt" ? "Legal" : "Legal",
      rows: [
        { icon: FileText, label: lang === "pt" ? "Termos e condições" : "Terms & conditions", sub: "termos" },
        { icon: Shield, label: lang === "pt" ? "Política de privacidade" : "Privacy policy", sub: "privacidade" },
      ],
    },
  ];

  // Render sub-pages
  if (sub === "idioma") return <PageIdioma onBack={() => setSub(null)} />;
  if (sub === "notificacoes") return <PageNotificacoes onBack={() => setSub(null)} />;
  if (sub === "enderecos") return <PageEnderecos onBack={() => setSub(null)} />;
  if (sub === "avaliacoes") return <PageAvaliacoes onBack={() => setSub(null)} />;
  if (sub === "ajuda") return <PageAjuda onBack={() => setSub(null)} />;
  if (sub === "termos") return <PageTermos onBack={() => setSub(null)} />;
  if (sub === "privacidade") return <PagePrivacidade onBack={() => setSub(null)} />;

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-28">
      {/* Brand header */}
      <div className="bg-white px-5 pt-6 pb-5 border-b border-[#EBEBEB] flex items-center gap-4">
        <img src="/og-image.png" alt="Zero Graus" className="w-14 h-14 rounded-full object-cover shrink-0 border border-[#EBEBEB]" />
        <div>
          <p className="font-bold text-base text-black leading-tight">Zero Graus Serviços</p>
          <p className="text-xs text-gray-400 mt-0.5">Uniformes · Moçambique</p>
        </div>
      </div>

      {/* Sections */}
      <div className="px-4 pt-5 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">
              {section.title}
            </p>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden">
              {section.rows.map((row, i) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.label}
                    onClick={() => row.sub ? setSub(row.sub) : row.href && navigate(row.href)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-gray-50 transition-colors ${
                      i < section.rows.length - 1 ? "border-b border-[#F2F2F2]" : ""
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-black" strokeWidth={1.8} />
                    </div>
                    <span className="flex-1 text-sm font-medium text-black">{row.label}</span>
                    {row.value && (
                      <span className="text-xs text-gray-400 mr-1">{row.value}</span>
                    )}
                    <ChevronRight size={16} className="text-gray-300" strokeWidth={2} />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <p className="text-center text-xs text-gray-300 pb-2">Versão 1.0.0</p>
      </div>
    </div>
  );
}
