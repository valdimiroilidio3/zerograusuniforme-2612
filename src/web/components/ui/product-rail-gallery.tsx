"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type GarmentKind = "tee" | "knit" | "hoodie" | "shirt" | "jacket" | "coat";
export interface RailGarment {
  id: string;
  name: string;
  description?: string;
  kind?: GarmentKind;
  color?: string;
  trim?: string;
  image?: string;
  backImage?: string;
  sideImage?: string;
  tag?: string;
  details?: string[];
  /** Product page to visit from the detail view. */
  href?: string;
  /** Makes the shirt's sleeves short rather than long. */
  shortSleeve?: boolean;
  /** Adds two stripes to the cuffs. */
  cuffStripes?: boolean;
}
export interface ClothingRailHeroLabels { front: string; back: string; close: string; show: string }
export interface ClothingRailHeroProps extends React.ComponentProps<"section"> {
  items: RailGarment[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  autoplay?: boolean;
  interval?: number;
  hanger?: "wood" | "matte" | "none";
  labels?: ClothingRailHeroLabels;
  onOpenChange?: (index: number | null) => void;
}
const defaults: ClothingRailHeroLabels = { front: "Frente", back: "Costas", close: "Fechar", show: "Mostrar" };

/** Illustration is deliberately a drawing: it is not a photograph of stock. */
function Garment({ item, back = false, hanger = "wood" }: { item: RailGarment; back?: boolean; hanger?: "wood" | "matte" | "none" }) {
  const color = item.color ?? "#d3d7db";
  const trim = item.trim ?? "#8dacc7";
  const knit = item.kind === "knit" || item.kind === "hoodie";
  const short = item.shortSleeve;
  const picture = back ? item.backImage : item.image;
  return <svg viewBox="0 0 200 310" className="h-full w-full overflow-visible" aria-hidden="true">
    <defs><linearGradient id={`shade-${item.id}-${back ? "back" : "front"}`} x1="0" x2="1" y1="0" y2="0"><stop stopColor="#000" stopOpacity=".13"/><stop offset=".3" stopColor="#fff" stopOpacity=".14"/><stop offset=".72" stopColor="#fff" stopOpacity=".03"/><stop offset="1" stopColor="#000" stopOpacity=".18"/></linearGradient></defs>
    {hanger !== "none" && <g fill="none" strokeLinecap="round"><path d="M100 34V18c0-9 13-10 13-2" stroke="#919798" strokeWidth="3"/><path d="M38 57Q70 39 100 35Q130 39 162 57" stroke={hanger === "matte" ? "#333" : "#a87955"} strokeWidth="8"/></g>}
    {picture ? <image href={picture} x="0" y="32" width="200" height="278" preserveAspectRatio="xMidYMin meet"/> : <g strokeLinejoin="round">
      {short ? <><path d="M48 49 29 53 11 97 31 110 48 96Z" fill={color} stroke="#5a6266" strokeOpacity=".23"/><path d="m152 49 19 4 18 44-20 13-17-14Z" fill={color} stroke="#5a6266" strokeOpacity=".23"/></> : <><path d="M46 49Q29 55 26 77L18 215Q29 223 44 218L50 97Z" fill={color} stroke="#5a6266" strokeOpacity=".23"/><path d="M154 49q17 6 20 28l8 138q-11 8-26 3l-6-121Z" fill={color} stroke="#5a6266" strokeOpacity=".23"/></>}
      <path d="M78 37Q100 43 122 37L155 49Q160 60 157 100L160 235Q100 243 40 235L43 100Q40 60 45 49Z" fill={color} stroke="#5a6266" strokeOpacity=".25"/>
      <path d="M78 37Q100 43 122 37L155 49Q160 60 157 100L160 235Q100 243 40 235L43 100Q40 60 45 49Z" fill={`url(#shade-${item.id}-${back ? "back" : "front"})`}/>
      {knit ? <><path d="M79 37Q100 53 121 37L125 40Q100 60 75 40Z" fill={trim}/><path d="M41 222Q100 227 159 222L160 235Q100 243 40 235Z" fill={trim}/>{item.cuffStripes && <g stroke={trim} strokeWidth="4"><path d="m20 199 24 3M19 207l24 3M156 202l24-3M157 210l24-3"/></g>}</> : <>{!back && <><path d="M78 37 100 48 88 63 70 51Z" fill={color} stroke="#657078" strokeOpacity=".3"/><path d="m122 37-22 11 12 15 18-12Z" fill={color} stroke="#657078" strokeOpacity=".3"/><path d="M100 49v188" stroke="#68747a" strokeOpacity=".3"/>{[75, 101, 127, 153, 179, 205].map(y => <circle key={y} cx="103" cy={y} r="1.7" fill="#89959b"/>)}<path d="M118 90h25v27h-25z" fill="none" stroke="#68747a" strokeOpacity=".28"/></>}</>}
      <path d="M55 70q8 35 5 100M145 70q-8 35-5 100M63 225q37 4 74 0" fill="none" stroke="#4d5961" strokeOpacity=".1"/>
    </g>}
  </svg>;
}

export function ClothingRailHero({ items, eyebrow, heading, caption, action, autoplay = false, interval = 2600, hanger = "wood", labels = defaults, onOpenChange, className = "", ...rest }: ClothingRailHeroProps) {
  const [active, setActive] = React.useState(0);
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [back, setBack] = React.useState(false);
  const [playing, setPlaying] = React.useState(autoplay);
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const drag = React.useRef<number | null>(null);
  const current = items[active];
  React.useEffect(() => {
    if (!playing || openIndex !== null || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive(i => (i + 1) % items.length), Math.max(interval, 1000));
    return () => window.clearInterval(timer);
  }, [playing, openIndex, items.length, interval]);
  React.useEffect(() => {
    if (openIndex === null) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpenIndex(null); onOpenChange?.(null); buttonRefs.current[openIndex]?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = old; document.removeEventListener("keydown", onKey); };
  }, [openIndex, onOpenChange]);
  const choose = (index: number) => { setPlaying(false); setActive(Math.max(0, Math.min(items.length - 1, index))); };
  const close = () => { const index = openIndex; setOpenIndex(null); onOpenChange?.(null); if (index !== null) requestAnimationFrame(() => buttonRefs.current[index]?.focus()); };
  const open = (index: number) => { setPlaying(false); setActive(index); setBack(false); setOpenIndex(index); onOpenChange?.(index); };
  return <section {...rest} className={`rail-gallery ${className}`}>
    <header className="rail-heading">{eyebrow && <p>{eyebrow}</p>}{heading && <h2>{heading}</h2>}</header>
    <div className="rail-stage" role="group" aria-label={heading || "Arara de roupa"} onPointerDown={e => { drag.current = e.clientX; }} onPointerUp={e => { if (drag.current !== null && Math.abs(e.clientX - drag.current) > 45) choose(active + (e.clientX < drag.current ? 1 : -1)); drag.current = null; }}>
      <div className="rail-bar" aria-hidden="true" />
      <div className="rail-items" style={{ "--active": active, "--count": items.length } as React.CSSProperties}>
        {items.map((item, i) => <button key={item.id} ref={node => { buttonRefs.current[i] = node; }} type="button" className={`rail-item ${active === i ? "is-active" : ""}`} aria-label={`${labels.show} ${item.name}`} aria-pressed={active === i} onMouseEnter={() => { if (window.matchMedia("(hover: hover)").matches) choose(i); }} onClick={() => active === i ? open(i) : choose(i)} onKeyDown={e => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { e.preventDefault(); const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowRight" ? 1 : -1))); choose(next); buttonRefs.current[next]?.focus(); } }}>
          <span className="rail-garment"><Garment item={item} hanger={hanger}/></span>{item.tag && <span className="rail-tag">{item.tag}</span>}
        </button>)}
      </div>
    </div>
    <div className="rail-controls"><button type="button" aria-label="Peça anterior" onClick={() => choose(active - 1)} disabled={active === 0}><ChevronLeft size={19}/></button><div className="rail-dots">{items.map((item, i) => <button key={item.id} type="button" className={i === active ? "selected" : ""} aria-label={`${labels.show} ${item.name}`} aria-current={i === active} onClick={() => choose(i)}/>)}</div><button type="button" aria-label="Peça seguinte" onClick={() => choose(active + 1)} disabled={active === items.length - 1}><ChevronRight size={19}/></button></div>
    <div className="rail-caption" aria-live="polite"><span>{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span><h3>{current?.name ?? caption}</h3><p>{current?.description ?? caption}</p>{current && <button type="button" onClick={() => open(active)}>Explorar peça <span aria-hidden="true">↗</span></button>}{action}</div>
    {openIndex !== null && items[openIndex] && createPortal(<div className="rail-dialog" role="dialog" aria-modal="true" aria-labelledby="rail-detail-title" onKeyDown={e => { if (e.key !== "Tab") return; const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')); const first = controls[0], last = controls[controls.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); } }}>
      <button className="rail-dialog-backdrop" type="button" aria-label={labels.close} onClick={close} tabIndex={-1}/><button ref={closeRef} type="button" className="rail-close" onClick={close}>{labels.close} <X size={18}/></button>
      <div className="rail-dialog-content"><div className="rail-dialog-image"><Garment item={items[openIndex]} back={back} hanger={hanger}/></div><div className="rail-dialog-info"><p className="rail-dialog-number">{String(openIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</p><h2 id="rail-detail-title">{items[openIndex].name}</h2><p>{items[openIndex].description}</p><div className="rail-detail-tags">{items[openIndex].details?.map(detail => <span key={detail}>{detail}</span>)}</div>{(!items[openIndex].image || items[openIndex].backImage) && <div className="rail-face-controls" role="group" aria-label="Vista da peça"><button type="button" aria-pressed={!back} onClick={() => setBack(false)}>{labels.front}</button><button type="button" aria-pressed={back} onClick={() => setBack(true)}>{labels.back}</button></div>}<p className="rail-illustration-note">{items[openIndex].image ? "Imagem ilustrativa gerada por IA. Não é uma fotografia do produto. A vista de costas não está disponível." : "Ilustração de referência; os detalhes e as cores podem variar."}</p>{items[openIndex].href && <a href={items[openIndex].href} className="rail-product-link">Ver produto <span>↗</span></a>}</div></div>
    </div>, document.body)}
  </section>;
}
export default ClothingRailHero;
