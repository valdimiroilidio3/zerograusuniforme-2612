// ============ TYPES ============
export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  /** Optional per-color image overrides. Key = color name (e.g. "Branco") */
  colorImages?: Record<string, string>;
  /** Attribution for a reference photo, not an exact image of stock. */
  photoCredit?: { author: string; source: string; license: string; licenseUrl: string };
  category: string;
  sizes: string[];
  colors: ColorOption[];
  rating: number;
  reviews: number;
  inStock: boolean;
  featured?: boolean;
  tags?: string[];
}

/**
 * Returns the correct image for a product given an optional selected color.
 * Priority:
 *  1. product.colorImages[colorName]  — explicit per-product override
 *  2. SHIRT_COLOR_IMAGES[colorName]   — auto for shirt-type products
 *  3. product.image                   — fallback
 */
export function getProductImage(product: Product, colorName?: string): string {
  if (!colorName) return product.image;
  // Explicit override on the product takes highest priority
  if (product.colorImages?.[colorName]) return product.colorImages[colorName];
  // Auto-apply shirt images to products that use prod-shirt.jpg as base
  if (product.image === "/prod-shirt.jpg" && SHIRT_COLOR_IMAGES[colorName]) {
    return SHIRT_COLOR_IMAGES[colorName];
  }
  return product.image;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  slug: string;
  count: number;
}

export interface School {
  id: string;
  name: string;
  location: string;
  type: string;
  products: string[];
}

// ─── Imagens por cor (camisas/polos) ────────────────────────────────────────
// Maps color name → public image path. Used by products that have per-color photos.
export const SHIRT_COLOR_IMAGES: Record<string, string> = {
  "Branco":        "/shirt-branco.jpg",
  "Preto":         "/shirt-preto.jpg",
  "Azul Marinho":  "/shirt-azul-marinho.jpg",
  "Azul Claro":    "/shirt-azul-claro.jpg",
  "Azul Royal":    "/shirt-azul-marinho.jpg",   // closest available
  "Cinza":         "/shirt-cinza.jpg",
  "Cinza Escuro":  "/shirt-cinza.jpg",
  "Verde":         "/shirt-verde.jpg",
  "Verde Escuro":  "/shirt-verde.jpg",
  "Verde Militar": "/shirt-verde.jpg",
  "Vermelho":      "/shirt-vermelho.jpg",
  "Laranja":       "/shirt-laranja.jpg",
  "Amarelo":       "/shirt-amarelo.jpg",
  "Bege":          "/shirt-bege.jpg",
  "Bordeaux":      "/shirt-bordeaux.jpg",
  "Roxo":          "/shirt-roxo.jpg",
  "Rosa":          "/shirt-bege.jpg",           // closest available
  "Castanho":      "/shirt-bege.jpg",
  "Creme":         "/shirt-branco.jpg",
};

// ─── Paleta de cores ────────────────────────────────────────────────────────
const C = {
  Branco:       { name: "Branco",        hex: "#FFFFFF" },
  Preto:        { name: "Preto",         hex: "#111111" },
  AzulMarinho:  { name: "Azul Marinho",  hex: "#1B3A6B" },
  AzulClaro:    { name: "Azul Claro",    hex: "#5B9BD5" },
  AzulRoyal:    { name: "Azul Royal",    hex: "#2563EB" },
  Cinza:        { name: "Cinza",         hex: "#9CA3AF" },
  CinzaEscuro:  { name: "Cinza Escuro",  hex: "#374151" },
  Verde:        { name: "Verde",         hex: "#16A34A" },
  VerdeEscuro:  { name: "Verde Escuro",  hex: "#14532D" },
  VerdeMilitar: { name: "Verde Militar", hex: "#4D5D3A" },
  Vermelho:     { name: "Vermelho",      hex: "#DC2626" },
  Laranja:      { name: "Laranja",       hex: "#EA580C" },
  Amarelo:      { name: "Amarelo",       hex: "#FACC15" },
  Bege:         { name: "Bege",          hex: "#D4C5A9" },
  Castanho:     { name: "Castanho",      hex: "#92400E" },
  Rosa:         { name: "Rosa",          hex: "#F472B6" },
  Roxo:         { name: "Roxo",          hex: "#7C3AED" },
  Bordeaux:     { name: "Bordeaux",      hex: "#7F1D1D" },
  Creme:        { name: "Creme",         hex: "#FEF9C3" },
};

// ============ PRODUCTS ============
export const products: Product[] = [
  // ── CAMISAS ESCOLARES ─────────────────────────────────────────────────────
  {
    id: "1",
    name: "Camisa Escolar Manga Curta",
    description: "Camisa escolar de tecido respirável 100% algodão. Disponível em múltiplas cores, de fácil manutenção e lavagem.",
    price: 450, originalPrice: 550,
    image: "/products/camisa-curta.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulClaro, C.AzulMarinho, C.Cinza, C.Verde, C.Vermelho, C.Preto],
    rating: 4.6, reviews: 312, inStock: true, featured: true,
    tags: ["camisa", "escolar"],
  },
  {
    id: "2",
    name: "Camisa Escolar Manga Comprida",
    description: "Camisa de manga comprida ideal para épocas frias ou cerimónias escolares. Tecido premium resistente.",
    price: 520,
    image: "/products/camisa-comprida.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulMarinho, C.AzulClaro, C.Cinza, C.Preto, C.Verde, C.Bordeaux],
    rating: 4.5, reviews: 187, inStock: true, featured: false,
    tags: ["camisa", "escolar", "manga comprida"],
  },
  {
    id: "3",
    name: "Camisa Polo Escolar",
    description: "Camisa polo em piqué de algodão. Confortável e durável para uniforme semi-formal.",
    price: 480, originalPrice: 600,
    image: "/products/polo.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulMarinho, C.Verde, C.Vermelho, C.Preto, C.AzulRoyal, C.Cinza, C.Amarelo],
    rating: 4.7, reviews: 245, inStock: true, featured: true,
    tags: ["polo", "camisa", "escolar"],
  },
  {
    id: "4",
    name: "Camisa Oxford Escolar",
    description: "Camisa Oxford de tecido encorpado e durável para uniformes formais e cerimónias.",
    price: 560,
    image: "/products/camisa-comprida.jpg",
    category: "escolar",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulClaro, C.AzulMarinho, C.Cinza, C.Rosa],
    rating: 4.4, reviews: 98, inStock: true, featured: false,
    tags: ["camisa", "oxford", "escolar"],
  },
  {
    id: "5",
    name: "T-Shirt Escolar Básica",
    description: "T-shirt básica de algodão para uso escolar. Mantém a cor após múltiplas lavagens.",
    price: 280,
    image: "/products/tshirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","XS","S","M","L"],
    colors: [C.Branco, C.AzulClaro, C.Verde, C.Vermelho, C.Amarelo, C.Preto, C.Cinza, C.Rosa, C.Roxo],
    rating: 4.3, reviews: 423, inStock: true, featured: false,
    tags: ["t-shirt", "escolar"],
  },
  {
    id: "6",
    name: "Camisa Técnica de Trabalho",
    description: "Camisa de trabalho com tecido reforçado nos cotovelos. Ideal para profissionais técnicos e industriais.",
    price: 620,
    image: "/prod-shirt.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.VerdeMilitar, C.Preto, C.Cinza, C.CinzaEscuro, C.Laranja],
    rating: 4.8, reviews: 134, inStock: true, featured: false,
    tags: ["camisa", "profissional"],
  },
  {
    id: "7",
    name: "Camisa Social Profissional",
    description: "Camisa social de tecido fino para escritórios e empresas. Visual impecável o dia todo.",
    price: 750, originalPrice: 900,
    image: "/prod-shirt.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulClaro, C.AzulMarinho, C.Cinza, C.Rosa, C.Creme, C.Roxo],
    rating: 4.6, reviews: 76, inStock: true, featured: false,
    tags: ["camisa", "social", "profissional"],
  },
  {
    id: "8",
    name: "Camisa de Higiene Hospitalar",
    description: "Camisa para profissionais de saúde em tecido antimicrobiano. Confortável para longas horas de trabalho.",
    price: 680,
    image: "/prod-shirt.jpg",
    category: "higiene",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulClaro, C.Verde, C.Rosa, C.Roxo, C.Cinza],
    rating: 4.9, reviews: 89, inStock: true, featured: true,
    tags: ["camisa", "higiene", "saúde"],
  },

  // ── CAMISOLAS / SWEATSHIRTS ────────────────────────────────────────────────
  {
    id: "9",
    name: "Camisola Escolar com Capuz",
    description: "Camisola com capuz para dias frios. Forro interno macio e bolso canguru frontal.",
    price: 750, originalPrice: 950,
    image: "/products/hoodie.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.Verde, C.Vermelho, C.Bordeaux, C.Roxo, C.Castanho],
    rating: 4.8, reviews: 334, inStock: true, featured: true,
    tags: ["camisola", "hoodie", "escolar"],
  },
  {
    id: "10",
    name: "Camisola Escolar Sem Capuz",
    description: "Sweatshirt escolar clássica de moletão leve com bordado disponível a pedido.",
    price: 620,
    image: "/products/sweatshirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.Verde, C.Branco, C.AzulRoyal, C.Vermelho],
    rating: 4.6, reviews: 218, inStock: true, featured: false,
    tags: ["camisola", "sweatshirt", "escolar"],
  },
  {
    id: "11",
    name: "Camisola Polo Manga Comprida",
    description: "Polo de manga comprida para o inverno escolar. Algodão piquet com elastano para maior conforto.",
    price: 540, originalPrice: 650,
    image: "/prod-shirt.jpg",
    category: "escolar",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulMarinho, C.Verde, C.Cinza, C.Preto, C.Vermelho, C.Castanho, C.Bordeaux],
    rating: 4.5, reviews: 145, inStock: true, featured: false,
    tags: ["polo", "manga comprida", "escolar"],
  },
  {
    id: "12",
    name: "Camisola Zip Completo Escolar",
    description: "Camisola com fecho de correr completo. Ideal para crianças pequenas e como camada intermédia.",
    price: 820, originalPrice: 1000,
    image: "/prod-shirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","XS","S","M","L"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.Verde, C.Vermelho, C.Bordeaux, C.CinzaEscuro],
    rating: 4.6, reviews: 178, inStock: true, featured: true,
    tags: ["camisola", "zip", "escolar"],
  },
  {
    id: "13",
    name: "Camisola Colégio Premium",
    description: "Camisola de tricot premium com bordado de escola. Acabamento em lã acrílica anti-borboto.",
    price: 950,
    image: "/prod-shirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.VerdeEscuro, C.Bordeaux, C.Preto, C.Cinza, C.Castanho],
    rating: 4.9, reviews: 212, inStock: true, featured: true,
    tags: ["camisola", "colégio", "premium"],
  },
  {
    id: "14",
    name: "Camisola Profissional Técnica",
    description: "Sweatshirt para uso profissional. Tecido anti-pilling resistente a lavagens frequentes.",
    price: 700,
    image: "/prod-shirt.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Preto, C.CinzaEscuro, C.AzulMarinho, C.VerdeMilitar, C.Laranja],
    rating: 4.7, reviews: 91, inStock: true, featured: false,
    tags: ["camisola", "profissional"],
  },
  {
    id: "15",
    name: "Camisola Térmica Interior",
    description: "Camisola interior térmica em microfibra que retém o calor sem volume excessivo.",
    price: 380,
    image: "/prod-shirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.Preto, C.Cinza, C.AzulMarinho, C.Bordeaux],
    rating: 4.5, reviews: 143, inStock: true, featured: false,
    tags: ["camisola", "térmica"],
  },

  // ── CALÇAS ─────────────────────────────────────────────────────────────────
  {
    id: "16",
    name: "Calças Escolares Formais",
    description: "Calças formais de tecido premium para uso escolar. Corte clássico, resistente e confortável.",
    price: 650,
    image: "/products/calcas.jpg",
    category: "escolar",
    sizes: ["28", "30", "32", "34", "36", "38", "40", "42", "44"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.CinzaEscuro, C.VerdeEscuro],
    rating: 4.5, reviews: 178, inStock: true, featured: false,
    tags: ["calças", "escolar"],
  },
  {
    id: "17",
    name: "Calças Escola Infantil",
    description: "Calças escolares infantis com elástico na cintura. Material suave e resistente.",
    price: 450, originalPrice: 550,
    image: "/prod-pants.jpg",
    category: "escolar",
    sizes: ["2", "4", "6", "8", "10", "12"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.Creme, C.Verde],
    rating: 4.6, reviews: 267, inStock: true, featured: false,
    tags: ["calças", "escolar", "infantil"],
  },
  {
    id: "18",
    name: "Calças Chino Escolar",
    description: "Calças chino de tecido leve para uniformes semi-casuais. Corte slim moderno.",
    price: 700, originalPrice: 850,
    image: "/prod-pants.jpg",
    category: "escolar",
    sizes: ["30", "32", "34", "36", "38", "40"],
    colors: [C.Bege, C.Cinza, C.AzulMarinho, C.Preto, C.VerdeEscuro, C.Castanho],
    rating: 4.4, reviews: 143, inStock: true, featured: true,
    tags: ["calças", "chino", "escolar"],
  },
  {
    id: "19",
    name: "Calças de Ganga Escolar",
    description: "Calças de ganga resistente para uso escolar casual. Reforçadas nos joelhos.",
    price: 780,
    image: "/prod-pants.jpg",
    category: "escolar",
    sizes: ["28", "30", "32", "34", "36", "38"],
    colors: [C.AzulMarinho, C.AzulClaro, C.Preto, C.CinzaEscuro],
    rating: 4.6, reviews: 167, inStock: true, featured: false,
    tags: ["calças", "ganga", "escolar"],
  },
  {
    id: "20",
    name: "Bermuda Escolar Desportiva",
    description: "Bermuda para educação física em tecido de secagem rápida. Elástico na cintura.",
    price: 420, originalPrice: 520,
    image: "/prod-pants.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.Preto, C.AzulMarinho, C.Cinza, C.Verde, C.Vermelho, C.AzulRoyal, C.Laranja],
    rating: 4.4, reviews: 198, inStock: true, featured: false,
    tags: ["bermuda", "desporto", "escolar"],
  },
  {
    id: "21",
    name: "Calças de Trabalho Industrial",
    description: "Calças robustas com reforço nos joelhos e múltiplos bolsos utilitários.",
    price: 850,
    image: "/prod-pants.jpg",
    category: "profissional",
    sizes: ["34", "36", "38", "40", "42", "44", "46"],
    colors: [C.VerdeMilitar, C.Preto, C.CinzaEscuro, C.AzulMarinho, C.Castanho, C.Laranja],
    rating: 4.7, reviews: 112, inStock: true, featured: false,
    tags: ["calças", "trabalho", "profissional"],
  },
  {
    id: "22",
    name: "Calças Sociais Profissionais",
    description: "Calças sociais anti-rugas para escritórios e empresas. Visual profissional impecável.",
    price: 900,
    image: "/prod-pants.jpg",
    category: "profissional",
    sizes: ["34", "36", "38", "40", "42", "44"],
    colors: [C.Preto, C.CinzaEscuro, C.AzulMarinho, C.Cinza, C.Castanho, C.Bordeaux],
    rating: 4.5, reviews: 89, inStock: true, featured: false,
    tags: ["calças", "social", "profissional"],
  },
  {
    id: "23",
    name: "Calças Médico / Enfermeiro (Scrub)",
    description: "Calças scrub para profissionais de saúde. Tecido leve com elástico e bolsos laterais.",
    price: 580,
    image: "/prod-pants.jpg",
    category: "higiene",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Verde, C.AzulClaro, C.Branco, C.Rosa, C.Roxo, C.Preto, C.Cinza],
    rating: 4.8, reviews: 156, inStock: true, featured: false,
    tags: ["calças", "scrub", "higiene"],
  },
  {
    id: "24",
    name: "Calças Cargo Técnico",
    description: "Calças cargo com 6 bolsos para técnicos e mecânicos. Tecido ripstop resistente.",
    price: 780,
    image: "/prod-pants.jpg",
    category: "segurança",
    sizes: ["34", "36", "38", "40", "42", "44"],
    colors: [C.VerdeMilitar, C.Preto, C.CinzaEscuro, C.Castanho, C.AzulMarinho],
    rating: 4.6, reviews: 67, inStock: true, featured: false,
    tags: ["calças", "cargo", "segurança"],
  },

  // ── SAIAS ─────────────────────────────────────────────────────────────────
  {
    id: "25",
    name: "Saia Escolar Plissada",
    description: "Saia escolar plissada de tecido premium. Corte elegante e confortável.",
    price: 550,
    image: "/products/saia.jpg",
    category: "escolar",
    sizes: ["28", "30", "32", "34", "36", "38"],
    colors: [C.AzulMarinho, C.Cinza, C.Verde, C.Preto, C.Bordeaux, C.CinzaEscuro],
    rating: 4.4, reviews: 95, inStock: true, featured: false,
    tags: ["saia", "escolar"],
  },
  {
    id: "26",
    name: "Saia Reta Escolar",
    description: "Saia reta clássica com fecho lateral discreto para uniformes formais.",
    price: 500, originalPrice: 620,
    image: "/prod-skirt.jpg",
    category: "escolar",
    sizes: ["28", "30", "32", "34", "36", "38", "40"],
    colors: [C.Preto, C.AzulMarinho, C.Cinza, C.CinzaEscuro, C.Verde, C.Bordeaux],
    rating: 4.3, reviews: 76, inStock: true, featured: false,
    tags: ["saia", "escolar"],
  },
  {
    id: "27",
    name: "Saia Infantil Escolar",
    description: "Saia escolar infantil com elástico e forro interior. Para meninas activas.",
    price: 380,
    image: "/prod-skirt.jpg",
    category: "escolar",
    sizes: ["2", "4", "6", "8", "10", "12"],
    colors: [C.AzulMarinho, C.Verde, C.Cinza, C.Rosa, C.Bordeaux, C.Roxo, C.Vermelho],
    rating: 4.5, reviews: 134, inStock: true, featured: false,
    tags: ["saia", "infantil", "escolar"],
  },
  {
    id: "28",
    name: "Saia Profissional Lápis",
    description: "Saia lápis slim de gabardine premium para escritórios e empresas.",
    price: 720,
    image: "/prod-skirt.jpg",
    category: "profissional",
    sizes: ["36", "38", "40", "42", "44"],
    colors: [C.Preto, C.CinzaEscuro, C.AzulMarinho, C.Cinza, C.Castanho, C.Bordeaux],
    rating: 4.6, reviews: 58, inStock: true, featured: false,
    tags: ["saia", "profissional"],
  },

  // ── MOCHILAS ──────────────────────────────────────────────────────────────
  {
    id: "29",
    name: "Mochila Escolar Premium",
    description: "Mochila ergonômica com costas acolchoadas, compartimento laptop e múltiplos bolsos.",
    price: 1250, originalPrice: 1500,
    image: "/products/mochila.jpg",
    category: "mochilas",
    sizes: ["Único"],
    colors: [C.AzulMarinho, C.Preto, C.Verde, C.Vermelho, C.Cinza, C.Roxo],
    rating: 4.8, reviews: 124, inStock: true, featured: true,
    tags: ["mochila", "premium"],
  },
  {
    id: "30",
    name: "Mochila Infantil Escolar",
    description: "Mochila leve para crianças do pré-escolar. Tecido impermeável com costas ergonômicas.",
    price: 780,
    image: "/prod-backpack.jpg",
    category: "mochilas",
    sizes: ["Único"],
    colors: [C.AzulClaro, C.Rosa, C.Verde, C.Vermelho, C.Amarelo, C.Roxo, C.Laranja],
    rating: 4.7, reviews: 189, inStock: true, featured: false,
    tags: ["mochila", "infantil"],
  },
  {
    id: "31",
    name: "Mochila Executiva Profissional",
    description: "Mochila elegante para profissionais com compartimento laptop 15\". Nylon impermeável.",
    price: 1800, originalPrice: 2200,
    image: "/prod-backpack.jpg",
    category: "mochilas",
    sizes: ["Único"],
    colors: [C.Preto, C.CinzaEscuro, C.AzulMarinho, C.Castanho],
    rating: 4.9, reviews: 67, inStock: true, featured: true,
    tags: ["mochila", "executiva"],
  },
  {
    id: "32",
    name: "Mochila Desportiva",
    description: "Mochila espaçosa para desporto e viagens. Compartimento lateral para garrafa de água.",
    price: 950,
    image: "/prod-backpack.jpg",
    category: "mochilas",
    sizes: ["Único"],
    colors: [C.Preto, C.AzulRoyal, C.Vermelho, C.VerdeMilitar, C.Cinza, C.Laranja],
    rating: 4.5, reviews: 98, inStock: true, featured: false,
    tags: ["mochila", "desportiva"],
  },
  {
    id: "33",
    name: "Mochila Mini Infantil",
    description: "Mini mochila para jardim de infância. Muito leve com designs divertidos.",
    price: 550, originalPrice: 680,
    image: "/prod-backpack.jpg",
    category: "mochilas",
    sizes: ["Único"],
    colors: [C.Rosa, C.AzulClaro, C.Amarelo, C.Vermelho, C.Verde, C.Roxo, C.Laranja],
    rating: 4.6, reviews: 234, inStock: true, featured: false,
    tags: ["mochila", "mini", "infantil"],
  },

  // ── PROFISSIONAL / BATAS ──────────────────────────────────────────────────
  {
    id: "34",
    name: "Bata de Laboratório",
    description: "Bata branca de laboratório em tecido de alta qualidade resistente a reagentes.",
    price: 750,
    image: "/products/bata.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco],
    rating: 4.7, reviews: 203, inStock: true, featured: false,
    tags: ["bata", "laboratório"],
  },
  {
    id: "35",
    name: "Bata Médica / Enfermagem",
    description: "Bata clínica para médicos e enfermeiros. Tecido anti-microbiano com bolsos funcionais.",
    price: 850, originalPrice: 1000,
    image: "/products/bata.jpg",
    category: "higiene",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.AzulClaro, C.Verde, C.Rosa, C.Roxo],
    rating: 4.8, reviews: 156, inStock: true, featured: true,
    tags: ["bata", "médica", "higiene"],
  },
  {
    id: "36",
    name: "Jaleca de Cozinha Chef",
    description: "Jaleca de chef resistente ao calor com botões duráveis. Aspecto profissional.",
    price: 920,
    image: "/prod-labcoat.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Branco, C.Preto, C.AzulMarinho, C.Cinza, C.Vermelho],
    rating: 4.6, reviews: 78, inStock: true, featured: false,
    tags: ["jaleca", "chef", "cozinha"],
  },
  {
    id: "37",
    name: "Casaco Escolar Formal",
    description: "Casaco escolar em lã acrílica para cerimónias. Corte clássico com botões metálicos.",
    price: 1100, originalPrice: 1350,
    image: "/prod-labcoat.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Preto, C.Cinza, C.Verde, C.Bordeaux, C.CinzaEscuro],
    rating: 4.7, reviews: 145, inStock: true, featured: true,
    tags: ["casaco", "formal", "escolar"],
  },
  {
    id: "38",
    name: "Fato de Macacão Profissional",
    description: "Fato de macacão para mecânicos e técnicos. Cobertura total com bolsos laterais.",
    price: 1350,
    image: "/cat-professional.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.VerdeMilitar, C.Preto, C.Laranja, C.CinzaEscuro],
    rating: 4.7, reviews: 54, inStock: true, featured: true,
    tags: ["macacão", "profissional"],
  },

  // ── SEGURANÇA / EPI ───────────────────────────────────────────────────────
  {
    id: "39",
    name: "Capacete de Segurança",
    description: "Capacete EPI homologado. Leve e resistente para construção e indústria.",
    price: 850, originalPrice: 1000,
    image: "/prod-helmet.jpg",
    category: "segurança",
    sizes: ["Único"],
    colors: [C.Branco, C.Amarelo, C.Laranja, C.Vermelho, C.AzulClaro, C.Verde],
    rating: 4.9, reviews: 56, inStock: true, featured: true,
    tags: ["capacete", "segurança"],
  },
  {
    id: "40",
    name: "Capacete Industrial Ventilado",
    description: "Capacete com ventilação para ambientes quentes. Ajuste de roda crochet. Aprovado CE.",
    price: 1100, originalPrice: 1300,
    image: "/prod-helmet.jpg",
    category: "segurança",
    sizes: ["Único"],
    colors: [C.Branco, C.Amarelo, C.Laranja, C.Vermelho, C.AzulClaro, C.Verde, C.Preto],
    rating: 4.8, reviews: 34, inStock: true, featured: false,
    tags: ["capacete", "industrial"],
  },
  {
    id: "41",
    name: "Colete Refletivo Alta Visibilidade",
    description: "Colete com faixas refletivas certificado EN ISO 20471 para obras e estrada.",
    price: 380,
    image: "/prod-vest.jpg",
    category: "segurança",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Amarelo, C.Laranja, C.Verde],
    rating: 4.8, reviews: 67, inStock: true, featured: false,
    tags: ["colete", "refletivo", "segurança"],
  },
  {
    id: "42",
    name: "Luvas de Segurança Industrial",
    description: "Luvas de proteção certificadas para trabalhos industriais e laboratório.",
    price: 450,
    image: "/prod-gloves.jpg",
    category: "segurança",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Cinza, C.Preto, C.Verde, C.Laranja],
    rating: 4.6, reviews: 89, inStock: true, featured: false,
    tags: ["luvas", "segurança"],
  },
  {
    id: "43",
    name: "Colete Táctico Profissional",
    description: "Colete multi-bolsos para seguranças e técnicos. Tecido respirável.",
    price: 650, originalPrice: 800,
    image: "/prod-vest.jpg",
    category: "segurança",
    sizes: ["M", "G", "GG", "XGG"],
    colors: [C.Preto, C.VerdeMilitar, C.CinzaEscuro],
    rating: 4.7, reviews: 43, inStock: true, featured: false,
    tags: ["colete", "táctico"],
  },
  {
    id: "44",
    name: "Jaleca de Segurança com Refletivos",
    description: "Jaleca com faixas refletivas integradas para supervisores de obra.",
    price: 950,
    image: "/prod-vest.jpg",
    category: "segurança",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Amarelo, C.Laranja, C.Verde, C.Preto, C.Vermelho],
    rating: 4.7, reviews: 41, inStock: true, featured: false,
    tags: ["jaleca", "refletiva", "segurança"],
  },

  // ── CALÇADO ───────────────────────────────────────────────────────────────
  {
    id: "45",
    name: "Sapato Escolar Clássico",
    description: "Sapato de couro legítimo para uso escolar. Sola antiderrapante e interior acolchoado.",
    price: 1200, originalPrice: 1500,
    image: "/cat-shoes.jpg",
    category: "calçado",
    sizes: ["28", "30", "32", "34", "36", "38", "40", "42", "44"],
    colors: [C.Preto, C.Castanho, C.AzulMarinho],
    rating: 4.6, reviews: 178, inStock: true, featured: false,
    tags: ["sapato", "escolar", "calçado"],
  },
  {
    id: "46",
    name: "Bota de Segurança Biqueira Aço",
    description: "Bota de trabalho certificada S3. Resistente a óleo, ácidos e impactos.",
    price: 1850,
    image: "/cat-shoes.jpg",
    category: "calçado",
    sizes: ["38", "39", "40", "41", "42", "43", "44", "45"],
    colors: [C.Preto, C.CinzaEscuro, C.Castanho],
    rating: 4.9, reviews: 92, inStock: true, featured: true,
    tags: ["bota", "segurança", "calçado"],
  },
  {
    id: "47",
    name: "Ténis Escolar Desportivo",
    description: "Ténis leve e respirável para educação física. Sola EVA amortecedora.",
    price: 850, originalPrice: 1050,
    image: "/cat-shoes.jpg",
    category: "calçado",
    sizes: ["28", "30", "32", "34", "36", "38", "40", "42"],
    colors: [C.Branco, C.Preto, C.AzulRoyal, C.Vermelho, C.Verde, C.Cinza],
    rating: 4.5, reviews: 245, inStock: true, featured: false,
    tags: ["ténis", "desportivo", "calçado"],
  },
  {
    id: "48",
    name: "Sapato Social Profissional",
    description: "Sapato social de couro genuíno para escritórios e cerimónias. Design clássico.",
    price: 1600,
    image: "/cat-shoes.jpg",
    category: "calçado",
    sizes: ["38", "39", "40", "41", "42", "43", "44", "45"],
    colors: [C.Preto, C.Castanho, C.AzulMarinho, C.Bordeaux],
    rating: 4.7, reviews: 63, inStock: true, featured: false,
    tags: ["sapato", "social", "calçado"],
  },

  // ── EXTRAS / ACESSÓRIOS ───────────────────────────────────────────────────
  {
    id: "49",
    name: "Gravata Escolar",
    description: "Gravata escolar em poliéster de fácil lavagem. Clip de fixação incluído.",
    price: 150, originalPrice: 200,
    image: "/product-photos/gravata-azul.png",
    photoCredit: { author: "Kris Alekseych Karlov", source: "https://commons.wikimedia.org/wiki/File:Pratt_Knot.png", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
    category: "escolar",
    sizes: ["Único"],
    colors: [C.AzulMarinho, C.Preto, C.Vermelho, C.Verde, C.Bordeaux, C.Cinza, C.Roxo],
    rating: 4.4, reviews: 167, inStock: true, featured: false,
    tags: ["gravata", "escolar"],
  },
  {
    id: "50",
    name: "Cinto Escolar Ajustável",
    description: "Cinto escolar em couro sintético com fivela metálica. Compatível com todas as calças.",
    price: 180,
    image: "/product-photos/cinto-preto.jpg",
    photoCredit: { author: "CEphoto, Uwe Aranas", source: "https://commons.wikimedia.org/wiki/File:Germany_Belt-and-Buckle-02.jpg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
    category: "escolar",
    sizes: ["Único"],
    colors: [C.Preto, C.Castanho, C.AzulMarinho],
    rating: 4.3, reviews: 201, inStock: true, featured: false,
    tags: ["cinto", "escolar"],
  },
  {
    id: "51",
    name: "Kit Uniforme Escolar Completo",
    description: "Kit completo: camisa + calças/saia + cinto. Tudo para o uniforme numa só compra.",
    price: 1350, originalPrice: 1700,
    image: "/cat-school.jpg",
    category: "escolar",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Verde, C.Preto, C.Cinza, C.Bordeaux],
    rating: 4.9, reviews: 456, inStock: true, featured: true,
    tags: ["kit", "uniforme", "completo"],
  },
  {
    id: "52",
    name: "Fato de Treino Escolar Completo",
    description: "Conjunto casaco + calças para educação física. Polyester respirável com faixas laterais.",
    price: 1450, originalPrice: 1800,
    image: "/prod-shirt.jpg",
    category: "escolar",
    sizes: ["nr4","nr6","nr8","nr10","nr12","nr14","nr16","XS","S","M","L","XL","XXL"],
    colors: [C.AzulMarinho, C.Preto, C.Verde, C.Vermelho, C.CinzaEscuro, C.AzulRoyal, C.Laranja],
    rating: 4.8, reviews: 289, inStock: true, featured: true,
    tags: ["fato treino", "desporto", "escolar"],
  },
  {
    id: "53",
    name: "Avental Profissional Impermeável",
    description: "Avental impermeável de PVC para cozinha industrial e laboratório.",
    price: 480, originalPrice: 580,
    image: "/cat-hygiene.jpg",
    category: "higiene",
    sizes: ["Único", "G", "GG"],
    colors: [C.Branco, C.AzulClaro, C.Preto, C.Verde, C.Vermelho, C.Rosa],
    rating: 4.6, reviews: 87, inStock: true, featured: false,
    tags: ["avental", "impermeável", "higiene"],
  },
  {
    id: "54",
    name: "Colete de Trabalho com Bolsos",
    description: "Colete prático com múltiplos bolsos frontais. Regulável para melhor ajuste.",
    price: 420,
    image: "/prod-vest.jpg",
    category: "profissional",
    sizes: ["XS","S","M","L","XL","XXL"],
    colors: [C.Preto, C.AzulMarinho, C.Cinza, C.VerdeMilitar, C.Castanho, C.Laranja],
    rating: 4.5, reviews: 61, inStock: true, featured: false,
    tags: ["colete", "trabalho"],
  },
  {
    id: "55",
    name: "Touca Cirúrgica Descartável (100 unid.)",
    description: "Toucas descartáveis em TNT para uso hospitalar e alimentar. Pacote com 100 unidades.",
    price: 220,
    image: "/cat-hygiene.jpg",
    category: "higiene",
    sizes: ["Único"],
    colors: [C.Branco, C.AzulClaro, C.Verde, C.Rosa],
    rating: 4.5, reviews: 312, inStock: true, featured: false,
    tags: ["touca", "higiene"],
  },
];

// ============ CATEGORIES ============
export const categories: Category[] = [
  { id: "escolar",     name: "Escolar",     description: "Uniformes completos para escolas", image: "/cat-school.jpg",      slug: "escolar",     count: 24 },
  { id: "mochilas",    name: "Mochilas",    description: "Mochilas para estudantes",          image: "/cat-backpacks.jpg",   slug: "mochilas",    count: 5  },
  { id: "profissional",name: "Profissional",description: "Uniformes para empresas",           image: "/cat-professional.jpg",slug: "profissional",count: 9  },
  { id: "segurança",   name: "Segurança",   description: "Equipamentos de proteção",          image: "/cat-safety.jpg",      slug: "segurança",   count: 7  },
  { id: "higiene",     name: "Higiene",     description: "Uniformes de saúde",                image: "/cat-hygiene.jpg",     slug: "higiene",     count: 5  },
  { id: "calçado",     name: "Calçado",     description: "Sapatos e botas",                   image: "/cat-shoes.jpg",       slug: "calçado",     count: 4  },
];

// ============ SCHOOLS ============
export const schools: School[] = [
  { id: "1", name: "Escola Primária Completa de Maputo", location: "Maputo", type: "Pública", products: ["Camisa Branca", "Calças/Saia Azul", "Mochila"] },
  { id: "2", name: "Colégio Internacional de Maputo",   location: "Maputo", type: "Internacional", products: ["Camisa Polo", "Calças Bege", "Casaco"] },
  { id: "3", name: "Escola Secundária Josina Machel",   location: "Maputo", type: "Pública", products: ["Camisa Azul", "Calças/Saia Cinza", "Mochila"] },
  { id: "4", name: "Colégio São João Baptista",         location: "Maputo", type: "Católica", products: ["Camisa Branca", "Calças/Saia Verde", "Colete"] },
  { id: "5", name: "Academia Técnica de Moçambique",    location: "Maputo", type: "Técnica", products: ["Camisa Técnica", "Calças Trabalho", "Capacete"] },
  { id: "6", name: "Escola Americana de Maputo",        location: "Maputo", type: "Internacional", products: ["Polo Personalizado", "Calças Khaki", "Mochila Premium"] },
  { id: "7", name: "Escola Secundária da Maxaquene",    location: "Maputo", type: "Pública", products: ["Camisa Verde", "Calças Pretas", "Mochila"] },
  { id: "8", name: "Instituto Médio Industrial",        location: "Maputo", type: "Técnica", products: ["Macacão Técnico", "Botas Segurança", "Capacete"] },
];

// ============ HELPERS ============
export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
export function getProductsByCategory(category: string): Product[] {
  if (!category || category === "todos") return products;
  return products.filter((p) => p.category === category);
}
export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}
export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase();
  return products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) || (p.tags && p.tags.some((t) => t.includes(q)))
  );
}
