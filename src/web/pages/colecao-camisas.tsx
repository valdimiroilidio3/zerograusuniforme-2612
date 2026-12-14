import { Link } from "wouter";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import { usePageTitle } from "@/lib/useSEO";

const items: RailGarment[] = [
  { id: "branca-curta", name: "Camisa branca · manga curta", kind: "shirt", shortSleeve: true, color: "#f2f1eb", tag: "ESCOLAR", description: "Um clássico escolar de linhas simples para todos os dias.", details: ["Manga curta", "Branco", "Escolar"], href: "/produto/1" },
  { id: "azul-curta", name: "Camisa azul-claro · manga curta", kind: "shirt", shortSleeve: true, color: "#a9d1e5", tag: "ESCOLAR", description: "Uma opção leve em azul-claro para o uniforme escolar.", details: ["Manga curta", "Azul-claro", "Escolar"], href: "/produto/1" },
  { id: "branca-comprida", name: "Camisa branca · manga comprida", kind: "shirt", color: "#f2f1eb", tag: "ESCOLAR", description: "A versão de manga comprida para dias mais frescos e ocasiões especiais.", details: ["Manga comprida", "Branco", "Escolar"], href: "/produto/2" },
  { id: "azul-comprida", name: "Camisa azul-claro · manga comprida", kind: "shirt", color: "#a9d1e5", tag: "ESCOLAR", description: "Conforto e apresentação numa camisa de manga comprida.", details: ["Manga comprida", "Azul-claro", "Escolar"], href: "/produto/2" },
  { id: "azul-marinho", name: "Camisa azul-marinho · manga curta", kind: "shirt", shortSleeve: true, color: "#1e355b", tag: "ESCOLAR", description: "Azul-marinho para um visual escolar discreto.", details: ["Manga curta", "Azul-marinho", "Escolar"], href: "/produto/1" },
  { id: "camisola-azul", name: "Camisola azul · riscas azul-claro", kind: "knit", color: "#18386b", trim: "#a1cee9", cuffStripes: true, tag: "ESCOLAR", description: "Camisola azul com riscas azul-claro no acabamento das mangas.", details: ["Manga comprida", "Azul", "Riscas azul-claro"], href: "/produto/10" },
];

export default function ColecaoCamisas() {
  usePageTitle("Coleção escolar");
  return <div className="collection-page pb-safe"><div className="collection-intro"><div><p>ZERO GRAUS / COLEÇÃO ESCOLAR</p><h1>Um uniforme.<br/><span>Mil histórias.</span></h1></div><p>Descubra as peças que acompanham cada dia de escola, do primeiro toque ao último sinal.</p></div><ClothingRailHero items={items} eyebrow="A COLEÇÃO · 06 PEÇAS" heading="Escolha a sua peça" caption="Passe pela arara e descubra os detalhes." labels={{ front: "Frente", back: "Costas", close: "Fechar", show: "Mostrar" }} /><div className="collection-footer"><p>As peças apresentadas são ilustrações. Consulte o produto para confirmar as opções disponíveis.</p><Link href="/produtos?categoria=escolar">Ver todos os uniformes escolares ↗</Link></div></div>;
}
