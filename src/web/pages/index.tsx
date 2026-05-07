import { Link } from "wouter";
import { useState, useEffect, useCallback } from "react";
import { ChevronRight, Tag, Shirt, Package, HardHat, Briefcase, Footprints, Truck, ShieldCheck, MessageCircle, Star, ChevronLeft, Pause, Play } from "lucide-react";
import { useProducts, useCategories } from "@/lib/useProducts";
import { waUrl, getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import { usePageTitle } from "@/lib/useSEO";

// ── Hero slide types ────────────────────────────────────────────────────
export type HeroSlide = {
  image: string;
  badge: string;
  title: string;
  sub: string;
  ctaLabel: string;
  ctaHref: string;
  gradient?: string;
};

// ── Default hero slides ─────────────────────────────────────────────────
const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    image: "/hero-1-school.jpg",
    badge: "🎒 Volta às Aulas 2026",
    title: "Uniformes\nde Qualidade",
    sub: "Para escolas e empresas em Moçambique",
    ctaLabel: "VER PRODUTOS",
    ctaHref: "/produtos",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.18) 100%)",
  },
  {
    image: "/hero-2-professional.jpg",
    badge: "💼 Empresas & Instituições",
    title: "Uniformes\nProfissionais",
    sub: "Batas, coletes, fardamentos para toda a equipa",
    ctaLabel: "VER PROFISSIONAL",
    ctaHref: "/produtos?categoria=profissional",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.15) 100%)",
  },
  {
    image: "/hero-3-safety.jpg",
    badge: "🦺 Equipamento de Segurança",
    title: "Proteção\nno Trabalho",
    sub: "Capacetes, coletes refletivos, luvas certificadas",
    ctaLabel: "VER SEGURANÇA",
    ctaHref: "/produtos?categoria=segurança",
    gradient: "linear-gradient(135deg, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.2) 100%)",
  },
  {
    image: "/hero-4-kits.jpg",
    badge: "🎒 Ano Lectivo 2026",
    title: "Kits\nEscolares",
    sub: "Tudo para a escola: mochilas, fardas, material",
    ctaLabel: "VER ESCOLAR",
    ctaHref: "/produtos?categoria=escolar",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 100%)",
  },
  {
    image: "/hero-5-backpacks.jpg",
    badge: "🎒 Mochilas & Acessórios",
    title: "Mochilas\nResistentes",
    sub: "Para o dia-a-dia escolar, confortáveis e duráveis",
    ctaLabel: "VER MOCHILAS",
    ctaHref: "/produtos?categoria=mochilas",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.74) 0%, rgba(0,0,0,0.12) 100%)",
  },
  {
    image: "/hero-6-hygiene.jpg",
    badge: "🧥 Saúde & Higiene",
    title: "Batas\n& Jalecas",
    sub: "Fardamento hospitalar e laboratorial de qualidade",
    ctaLabel: "VER HIGIENE",
    ctaHref: "/produtos?categoria=higiene",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.76) 0%, rgba(0,0,0,0.14) 100%)",
  },
  {
    image: "/hero-7-shoes.jpg",
    badge: "👟 Calçado",
    title: "Calçado\nEscolar",
    sub: "Sapatos e ténis confortáveis para o ano inteiro",
    ctaLabel: "VER CALÇADO",
    ctaHref: "/produtos?categoria=calçado",
    gradient: "linear-gradient(135deg, rgba(0,0,0,0.73) 0%, rgba(0,0,0,0.15) 100%)",
  },
];

function getHeroSlides(): HeroSlide[] {
  try {
    const raw = getSettings().hero_slides;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_HERO_SLIDES;
}

function HeroCarousel() {
  const slides = getHeroSlides();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  // Lê intervalo das settings (em segundos, default 5.5s)
  const intervalMs = Math.max(2, parseFloat(getSettings().hero_interval || "5.5")) * 1000;

  const next = useCallback(() => setCurrent((c) => (c + 1) % slides.length), [slides.length]);
  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const goTo = (i: number) => { setCurrent(i); setPaused(true); setTimeout(() => setPaused(false), intervalMs + 500); };

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, intervalMs);
    return () => clearInterval(t);
  }, [paused, next, intervalMs]);

  const slide = slides[current];

  return (
    <div
      className="relative rounded-3xl overflow-hidden select-none"
      style={{ height: parseInt(getSettings().hero_height || "230") }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides with crossfade */}
      {slides.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0, pointerEvents: i === current ? "auto" : "none" }}
        >
          <img
            src={s.image}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
            loading={i === 0 ? "eager" : "lazy"}
          />
          <div className="absolute inset-0" style={{ background: s.gradient || "linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 100%)" }} />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-between p-5 z-10">
        <div>
          <span className="inline-block bg-[#1D4ED8] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-3">
            {slide.badge}
          </span>
          <h1 className="text-white text-3xl font-black leading-none tracking-tight">
            {slide.title.split("\n").map((line, i) => (
              <span key={i}>
                {i === 0 ? line : <span style={{ color: "#93C5FD" }}>{line}</span>}
                {i === 0 && <br />}
              </span>
            ))}
          </h1>
          <p className="text-white/70 text-xs mt-1.5">{slide.sub}</p>
        </div>
        <div className="flex gap-2 items-end justify-between">
          <div className="flex gap-2">
            <Link href={slide.ctaHref}>
              <button className="bg-white text-black text-xs font-black px-5 py-2.5 rounded-xl">
                {slide.ctaLabel}
              </button>
            </Link>
            <a
              href={waUrl("Olá! Gostaria de solicitar um orçamento.")}
              className="bg-white/20 backdrop-blur border border-white/30 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
              target="_blank" rel="noopener noreferrer"
            >
              ORÇAMENTO
            </a>
          </div>

          {/* Dots */}
          <div className="flex gap-1.5 pb-0.5">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-5 h-1.5 bg-white"
                    : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Arrow buttons */}
      <button
        onClick={() => { prev(); setPaused(true); setTimeout(() => setPaused(false), 5500); }}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        onClick={() => { next(); setPaused(true); setTimeout(() => setPaused(false), 5500); }}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
      >
        <ChevronRight size={14} />
      </button>

      {/* Pause/Play button */}
      <button
        onClick={() => setPaused(!paused)}
        className="absolute top-3 right-3 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
        title={paused ? "Reproduzir" : "Pausar"}
      >
        {paused ? <Play size={12} className="ml-0.5" /> : <Pause size={12} />}
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10 z-20">
        <div
          key={`${current}-${paused}-${intervalMs}`}
          className="h-full bg-white/60"
          style={{
            animation: paused ? "none" : `heroProgress ${intervalMs / 1000}s linear forwards`,
            width: paused ? "0%" : undefined,
          }}
        />
      </div>

      <style>{`
        @keyframes heroProgress {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </div>
  );
}

const catIcons: Record<string, React.ElementType> = {
  escolar:      Shirt,
  mochilas:     Package,
  "segurança":  HardHat,
  profissional: Briefcase,
  higiene:      Tag,
  "calçado":    Footprints,
};

const TRUST = [
  { icon: Truck,        label: "Entrega rápida",     sub: "Maputo e interior" },
  { icon: ShieldCheck,  label: "Qualidade garantida", sub: "100% verificado" },
  { icon: MessageCircle,label: "Suporte WhatsApp",   sub: "Resposta imediata" },
];

function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded-lg w-3/4" />
        <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
      </div>
    </div>
  );
}

export default function Index() {
  usePageTitle();
  const { products, loading }    = useProducts();
  const { categories }  = useCategories();
  const newArrivals = products.slice(0, 4);
  const featured    = products.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="pb-safe page-enter overflow-guard">

      {/* ── HERO CAROUSEL ─────────────────────────────────────────── */}
      <div className="px-4 pt-3">
        <HeroCarousel />
      </div>

      {/* ── TRUST STRIP ───────────────────────────────────────────── */}
      <div className="px-4 pt-4">
        <div className="bg-white rounded-2xl p-3 flex items-center justify-around">
          {TRUST.map((t) => {
            const Icon = t.icon;
            const inner = (
              <>
                <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] flex items-center justify-center">
                  <Icon size={16} strokeWidth={2} className="text-black" />
                </div>
                <p className="text-[10px] font-black text-black leading-tight">{t.label}</p>
                <p className="text-[9px] text-gray-400 leading-tight">{t.sub}</p>
              </>
            );
            if (t.label === "Qualidade garantida") {
              return (
                <a key={t.label} href="/admin" className="flex flex-col items-center gap-1 text-center">
                  {inner}
                </a>
              );
            }
            return (
              <div key={t.label} className="flex flex-col items-center gap-1 text-center">
                {inner}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CATEGORY PILLS ────────────────────────────────────────── */}
      <div className="pt-5">
        <div className="px-4 flex items-center justify-between mb-3">
          <h2 className="text-base font-black">Categorias</h2>
        </div>
        <div className="px-4 flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {categories.map((cat) => {
            const Icon = catIcons[cat.id] || Shirt;
            return (
              <Link key={cat.id} href={`/produtos?categoria=${cat.slug}`}>
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                    <Icon size={22} strokeWidth={1.8} className="text-gray-800" />
                  </div>
                  <span className="text-[10px] font-bold text-gray-700 text-center leading-tight" style={{ maxWidth: 64 }}>{cat.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── NEW ARRIVALS ───────────────────────────────────────────── */}
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-black">Novidades</h2>
          <Link href="/produtos" className="flex items-center gap-0.5 text-xs font-bold text-[#1D4ED8]">
            Ver todos <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 stagger">
          {loading
            ? [1,2,3,4].map(i => <ProductSkeleton key={i} />)
            : newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
          }
        </div>
      </div>

      {/* ── PROMO BANNER ──────────────────────────────────────────── */}
      <div className="px-4 pt-6">
        <Link href="/produtos?categoria=profissional">
          <div className="rounded-3xl overflow-hidden bg-black p-5 flex items-center justify-between card-press">
            <div>
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">Profissional</p>
              <p className="text-white text-xl font-black leading-tight">Uniformes<br />para Empresas</p>
              <div className="mt-3 bg-[#1D4ED8] text-white text-[11px] font-black px-4 py-2 rounded-xl w-fit">
                EXPLORAR →
              </div>
            </div>
            <img
              src="/prod-labcoat.jpg"
              alt="Profissional"
              className="w-28 h-32 object-cover rounded-2xl flex-shrink-0"
            />
          </div>
        </Link>
      </div>

      {/* ── FEATURED ──────────────────────────────────────────────── */}
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-black">Em Destaque</h2>
          <Link href="/produtos" className="flex items-center gap-0.5 text-xs font-bold text-[#1D4ED8]">
            Ver todos <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 stagger">
          {loading
            ? [1,2,3,4].map(i => <ProductSkeleton key={i} />)
            : featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
          }
        </div>
      </div>

      {/* ── RATING STRIP ──────────────────────────────────────────── */}
      <div className="px-4 pt-6">
        <div className="bg-white rounded-2xl p-4 flex items-center gap-4">
          <div className="text-center flex-shrink-0">
            <p className="text-3xl font-black text-black">4.8</p>
            <div className="flex gap-0.5 justify-center mt-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={11} className="fill-[#1D4ED8] text-[#1D4ED8]" />
              ))}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">+500 avaliações</p>
          </div>
          <div className="w-px bg-gray-100 self-stretch" />
          <div>
            <p className="text-sm font-black text-black mb-1">Clientes satisfeitos</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              "Melhor fornecedor de uniformes escolares de Maputo. Qualidade excelente e entrega rápida."
            </p>
          </div>
        </div>
      </div>

      {/* ── ESCOLA CTA ────────────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-4">
        <div className="rounded-3xl bg-black p-5">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Parcerias Escolares</p>
          <p className="text-white text-lg font-black leading-snug mb-1">
            Encontra a tua escola
          </p>
          <p className="text-white/60 text-xs mb-4 leading-relaxed">
            Acesso directo a 120+ escolas de Maputo. Orçamentos personalizados para uniformes de qualidade.
          </p>
          <div className="flex gap-2">
            <Link href="/escolas" className="flex-1">
              <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm bg-white text-black hover:bg-gray-100">
                PROCURAR ESCOLA
              </button>
            </Link>
            <a
              href={waUrl("Olá! Gostaria de solicitar um orçamento de uniformes para a minha escola.")}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm text-white"
              style={{ background: "#25D366" }}
              target="_blank" rel="noopener noreferrer"
            >
              <MessageCircle size={16} />
              CONTACTO
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
