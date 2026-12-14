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
    badge: "🎒 Volta às Aulas",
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
    badge: "🎒 Ano Lectivo",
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
      style={{ height: Math.max(280, parseInt(getSettings().hero_height || "300", 10) || 300) }}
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
      <div className="absolute inset-0 flex flex-col justify-between p-6 z-10">
        <div>
          <span className="inline-block bg-white/15 border border-white/20 backdrop-blur-md text-white text-[9px] font-semibold px-3 py-1.5 rounded-full uppercase tracking-[.15em] mb-4">
            {slide.badge}
          </span>
          <h1 className="text-white text-[34px] font-semibold leading-[1.02] tracking-[-.04em]">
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
              <button className="bg-white text-black text-xs font-semibold px-5 py-3 rounded-full">
                {slide.ctaLabel}
              </button>
            </Link>
            <a
              href={waUrl("Olá! Gostaria de solicitar um orçamento.")}
              className="bg-white/10 backdrop-blur border border-white/30 text-white text-xs font-semibold px-4 py-3 rounded-full"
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
                aria-label={`Ir para slide ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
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
        aria-label="Slide anterior"
        onClick={() => { prev(); setPaused(true); setTimeout(() => setPaused(false), 5500); }}
        className="hidden absolute left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        aria-label="Slide seguinte"
        onClick={() => { next(); setPaused(true); setTimeout(() => setPaused(false), 5500); }}
        className="hidden absolute right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
      >
        <ChevronRight size={14} />
      </button>

      {/* Pause/Play button */}
      <button
        onClick={() => setPaused(!paused)}
        className="absolute top-3 right-3 z-20 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
        aria-label={paused ? "Reproduzir carrossel" : "Pausar carrossel"}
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

function DesktopLanding({ products, loading }: { products: ReturnType<typeof useProducts>["products"]; loading: boolean }) {
  const categories = [
    { title: "Escolar", sub: "Para cada novo começo.", image: "/cat-school.jpg", href: "/produtos?categoria=escolar" },
    { title: "Profissional", sub: "Feito para o seu dia a dia.", image: "/cat-professional.jpg", href: "/produtos?categoria=profissional" },
    { title: "Segurança", sub: "Proteção para ir mais longe.", image: "/cat-safety.jpg", href: "/produtos?categoria=seguran%C3%A7a" },
  ];
  const highlights = products.filter((product) => product.featured).slice(0, 4);
  return (
    <div className="editorial-landing hidden lg:block">
      <section className="editorial-hero editorial-parallax relative flex min-h-[calc(100svh-108px)] items-center overflow-hidden" aria-label="Coleção Zero Graus">
        <div className="absolute inset-0 bg-gradient-to-r from-[#e9e7e2]/70 via-transparent to-transparent" />
        <div className="relative w-full h-full min-h-[calc(100svh-108px)] px-[7vw] flex flex-col justify-center">
          <p className="text-[10px] tracking-[.32em] font-semibold uppercase leading-[2.1]">Uniformes que<br />acompanham<br />a sua história <span className="inline-block w-8 h-px align-middle bg-black ml-2" /></p>
          <h1 className="mt-8 max-w-[720px] text-[clamp(5rem,11vw,12rem)] leading-[.79] tracking-[-.085em] font-black uppercase">Zero<br />Graus<span className="text-blue-700">.</span></h1>
          <div className="mt-12 flex items-center gap-8"><Link href="/produtos" className="editorial-button">Explorar coleção <span>↗</span></Link><Link href="/escolas" className="editorial-text-link">Para escolas <span>↗</span></Link></div>
          <p className="absolute right-[7vw] bottom-12 text-[10px] font-semibold tracking-[.25em] uppercase leading-[2]">Feito para<br />ir mais<br />longe <span className="inline-block w-8 h-px align-middle bg-black ml-2" /></p>
          <a href="#colecoes" className="absolute left-[7vw] bottom-8 text-[9px] uppercase tracking-[.2em] text-black/60">Descobrir mais ↓</a>
        </div>
      </section>

      <section id="colecoes" className="bg-[#101010] text-white px-[7vw] py-9 xl:py-12 grid grid-cols-3 gap-8 xl:gap-16">
        {categories.map((category, index) => <Link href={category.href} key={category.title} className="group flex items-center gap-5 xl:gap-7 min-w-0"><div className="w-24 h-28 xl:w-28 xl:h-32 shrink-0 overflow-hidden bg-neutral-700"><img src={category.image} alt="" className="w-full h-full object-cover grayscale group-hover:scale-105 transition-transform duration-700" loading="lazy" /></div><div><span className="text-[9px] tracking-[.2em] text-white/45">0{index + 1} / COLEÇÃO</span><h2 className="text-lg font-semibold uppercase tracking-[.06em] mt-2">{category.title}</h2><p className="text-xs text-white/60 mt-2">{category.sub}</p><span className="inline-block mt-4 text-[9px] font-semibold uppercase tracking-[.12em] border-b border-white/50 pb-1">Explorar →</span></div></Link>)}
      </section>

      <section className="editorial-work editorial-parallax min-h-[75vh] flex items-center relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#e6e6e4]/80 via-[#e6e6e4]/30 to-transparent" />
        <div className="relative px-[7vw] py-28 max-w-[580px]"><p className="text-[10px] tracking-[.28em] uppercase font-semibold">Para quem faz acontecer</p><h2 className="mt-7 text-[clamp(4rem,7vw,7rem)] font-black leading-[.9] tracking-[-.06em] uppercase">Feito<br />para si.</h2><p className="mt-6 text-sm leading-relaxed max-w-[260px]">Conforto e presença para acompanhar cada desafio, todos os dias.</p><Link href="/produtos?categoria=profissional" className="editorial-button mt-8 inline-flex">Ver profissional <span>↗</span></Link></div>
      </section>

      <section className="bg-[#e9e8e4] px-[7vw] py-10 grid grid-cols-3 gap-8">{TRUST.map((item) => { const Icon = item.icon; return <div className="flex items-center gap-4" key={item.label}><Icon size={29} strokeWidth={1.3} /><div><h3 className="uppercase text-[10px] tracking-[.1em] font-bold">{item.label}</h3><p className="text-xs text-neutral-500 mt-1">{item.sub}</p></div></div>; })}</section>
      <section className="bg-[#f8f7f5] px-[7vw] py-20"><div className="flex items-end justify-between mb-9"><div><p className="text-[10px] font-semibold uppercase tracking-[.25em] text-neutral-500">A seleção Zero Graus</p><h2 className="text-3xl xl:text-4xl font-bold tracking-[-.04em] uppercase mt-3">Em destaque</h2></div><Link href="/produtos" className="editorial-text-link">Ver todos ↗</Link></div><div className="grid grid-cols-4 gap-5">{loading ? [1,2,3,4].map((i) => <ProductSkeleton key={i} />) : highlights.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}</div></section>
      <section className="bg-[#111] text-white px-[7vw] py-20 flex justify-between items-end gap-12"><div><p className="text-[10px] tracking-[.25em] uppercase text-white/50">Vamos criar algo juntos</p><h2 className="text-4xl xl:text-6xl font-bold tracking-[-.05em] mt-5">A sua equipa, a sua identidade.</h2><p className="mt-4 text-sm text-white/60">Uniformes para escolas, empresas e instituições.</p></div><a href={waUrl("Olá! Gostaria de solicitar um orçamento de uniformes.")} target="_blank" rel="noopener noreferrer" className="shrink-0 border border-white/60 px-7 py-4 text-[10px] uppercase tracking-[.14em] font-bold hover:bg-white hover:text-black transition-colors">Pedir orçamento ↗</a></section>
      <footer className="bg-[#111] text-white/50 border-t border-white/15 px-[7vw] py-7 flex justify-between text-[10px] uppercase tracking-[.14em]"><span>© Zero Graus · Moçambique</span><div className="flex gap-7"><Link href="/contacto">Contacto</Link><Link href="/escolas">Escolas</Link><Link href="/produtos">Produtos</Link></div></footer>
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
    <>
    <DesktopLanding products={products} loading={loading} />
    <div className="lg:hidden pb-safe page-enter overflow-guard max-w-[1280px] mx-auto">

      {/* ── HERO CAROUSEL ─────────────────────────────────────────── */}
      <div className="px-4 pt-3 lg:hidden">
        <HeroCarousel />
      </div>
      <section className="hidden lg:flex relative overflow-hidden rounded-[30px] mt-5 min-h-[610px] bg-[#07111e] items-center" aria-label="Uniformes Zero Graus">
        <img src="/hero-cinematic.jpg" alt="Estudante, profissional de saúde e trabalhador com uniformes" className="absolute inset-0 w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030b17]/90 via-[#061426]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030b17]/70 via-transparent to-[#030b17]/10" />
        <div className="relative z-10 max-w-[650px] px-14 xl:px-20 py-20">
          <span className="inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.24em] text-white/75"><span className="w-8 h-px bg-blue-300" /> Feito para ir mais longe</span>
          <h1 className="mt-7 text-[60px] xl:text-[70px] leading-[1.02] font-semibold tracking-[-.055em] text-white">Para quem faz<br /><span className="text-[#bcd5ff]">a diferença.</span></h1>
          <p className="mt-6 max-w-[410px] text-[16px] leading-[1.7] text-white/75">Uniformes e equipamentos que acompanham cada conquista. Na escola, no trabalho e em tudo o que vem a seguir.</p>
          <div className="flex items-center gap-5 mt-9">
            <Link href="/produtos" className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#0b1526] hover:bg-blue-100 transition-colors">Descobrir produtos <ChevronRight size={16} /></Link>
            <a href={waUrl("Olá! Gostaria de solicitar um orçamento.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-blue-200 transition-colors">Pedir orçamento <ChevronRight size={16} /></a>
          </div>
        </div>
        <div className="absolute bottom-8 left-14 xl:left-20 right-14 xl:right-20 flex items-center justify-between border-t border-white/20 pt-5 text-[10px] font-medium tracking-[.16em] uppercase text-white/60">
          <span>Zero Graus · Moçambique</span><span>Escolar &nbsp; / &nbsp; Profissional &nbsp; / &nbsp; Segurança</span>
        </div>
      </section>

      {/* ── TRUST STRIP ───────────────────────────────────────────── */}
      <div className="px-4 pt-4 lg:px-0 lg:pt-6">
        <div className="bg-white rounded-2xl p-3 flex items-center justify-around lg:py-6">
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
            return (
              <div key={t.label} className="flex flex-col items-center gap-1 text-center">
                {inner}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CATEGORY PILLS ────────────────────────────────────────── */}
      <div className="pt-5 lg:pt-14">
        <div className="px-4 flex items-center justify-between mb-3">
          <h2 className="text-base lg:text-3xl font-black tracking-tight">Categorias</h2>
        </div>
        <div className="px-4 flex gap-3 overflow-x-auto pb-1 scrollbar-hide lg:grid lg:grid-cols-6 lg:gap-4">
          {categories.map((cat) => {
            const Icon = catIcons[cat.id] || Shirt;
            return (
              <Link key={cat.id} href={`/produtos?categoria=${cat.slug}`}>
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0 lg:bg-white lg:rounded-2xl lg:py-6 lg:hover:shadow-md lg:transition-shadow">
                  <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-sm lg:bg-blue-50 lg:shadow-none">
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
      <div className="px-4 pt-6 lg:pt-14">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base lg:text-3xl font-black tracking-tight">Novidades</h2>
          <Link href="/produtos" className="flex items-center gap-0.5 text-xs font-bold text-[#1D4ED8]">
            Ver todos <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6 stagger">
          {loading
            ? [1,2,3,4].map(i => <ProductSkeleton key={i} />)
            : newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
          }
        </div>
      </div>

      {/* ── PROMO BANNER ──────────────────────────────────────────── */}
      <div className="px-4 pt-6 lg:pt-14">
        <Link href="/produtos?categoria=profissional">
          <div className="rounded-3xl overflow-hidden bg-black p-5 lg:px-12 lg:py-10 flex items-center justify-between card-press">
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
              className="w-28 h-32 lg:w-48 lg:h-44 object-cover rounded-2xl flex-shrink-0"
            />
          </div>
        </Link>
      </div>

      {/* ── FEATURED ──────────────────────────────────────────────── */}
      <div className="px-4 pt-6 lg:pt-14">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base lg:text-3xl font-black tracking-tight">Em Destaque</h2>
          <Link href="/produtos" className="flex items-center gap-0.5 text-xs font-bold text-[#1D4ED8]">
            Ver todos <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6 stagger">
          {loading
            ? [1,2,3,4].map(i => <ProductSkeleton key={i} />)
            : featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
          }
        </div>
      </div>

      {/* ── RATING STRIP ──────────────────────────────────────────── */}
      <div className="px-4 pt-6 lg:pt-14">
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
    </>
  );
}
