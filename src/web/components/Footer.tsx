import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { getSettings, waUrl } from "@/lib/settings";

/** Shared by storefront pages; admin has its own layout. */
export default function Footer({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  const settings = getSettings();
  const email = settings.email_contact || "info@zerograus.co.mz";
  const address = settings.address || "Maputo, Moçambique";
  return (
    <footer className={`store-footer ${compactOnMobile ? "store-footer-desktop" : ""}`}>
      <div className="store-footer-inner">
        <div className="store-footer-main">
          <div className="store-footer-brand">
            <Link href="/" className="store-footer-logo" aria-label="Zero Graus — início">ZERO GRAUS<span>.</span></Link>
            <p>Uniformes e equipamentos para escolas, empresas e profissionais em Moçambique.</p>
            <a className="store-footer-whatsapp" href={waUrl("Olá! Gostaria de saber mais sobre os vossos uniformes.")} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Fale connosco <ArrowUpRight size={15} /></a>
          </div>
          <nav aria-label="Navegação do rodapé" className="store-footer-columns">
            <div><h2>Explorar</h2><Link href="/produtos">Todos os produtos</Link><Link href="/colecao-escolar">Coleção escolar</Link><Link href="/produtos?categoria=profissional">Profissional</Link><Link href="/produtos?categoria=seguran%C3%A7a">Segurança</Link></div>
            <div><h2>Zero Graus</h2><Link href="/escolas">Escolas parceiras</Link><Link href="/personalizados">Personalizados</Link><Link href="/contacto">Contacto</Link></div>
          </nav>
          <div className="store-footer-contact"><h2>Estamos aqui</h2><p><MapPin size={16} aria-hidden="true" /> <span>{address}</span></p><a href={`mailto:${email}`}><Mail size={16} aria-hidden="true" /> <span>{email}</span></a><a href={waUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> <span>WhatsApp</span></a></div>
        </div>
        <div className="store-footer-bottom"><span>© {new Date().getFullYear()} Zero Graus. Todos os direitos reservados.</span><span>Feito para acompanhar cada conquista.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); }}>Voltar ao topo ↑</a></div>
      </div>
    </footer>
  );
}
