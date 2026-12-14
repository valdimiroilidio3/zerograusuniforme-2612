import { useState, useMemo, useEffect } from "react";
import { useSearch } from "wouter";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { useProducts, useCategories } from "@/lib/useProducts";
import ProductCard from "@/components/ProductCard";
import { usePageTitle } from "@/lib/useSEO";

const sortOptions = [
  { value: "default", label: "Relevância" },
  { value: "price-asc", label: "Preço ↑" },
  { value: "price-desc", label: "Preço ↓" },
  { value: "rating", label: "Avaliação" },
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

export default function Products() {
  usePageTitle("Produtos");
  const { products, loading }   = useProducts();
  const { categories } = useCategories();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const urlSearch = params.get("search") || "";
  const urlCategory = params.get("categoria") || "";

  const [search, setSearch] = useState(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortBy, setSortBy] = useState("default");
  const [showSort, setShowSort] = useState(false);

  useEffect(() => { setSearch(urlSearch); setSelectedCategory(urlCategory); }, [urlSearch, urlCategory]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    if (selectedCategory) {
      list = list.filter((p) => p.category === selectedCategory);
    }
    switch (sortBy) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
    }
    return list;
  }, [products, search, selectedCategory, sortBy]);

  return (
    <div className="pb-safe page-enter max-w-[1280px] mx-auto lg:px-8 lg:pt-8">
      {/* Search bar */}
      <div className="px-4 pt-3 pb-3">
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar produtos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-11 pr-10 rounded-2xl bg-white text-sm font-medium focus:outline-none shadow-sm"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="px-4 pb-3">
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          <button
            onClick={() => setSelectedCategory("")}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
              !selectedCategory ? "bg-black text-white" : "bg-white text-gray-600 shadow-sm"
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.slug ? "" : cat.slug)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                selectedCategory === cat.slug ? "bg-black text-white" : "bg-white text-gray-600 shadow-sm"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Count + Sort */}
      <div className="px-4 pb-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400">{filtered.length} produtos</span>
        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl shadow-sm text-xs font-bold"
          >
            <SlidersHorizontal size={13} />
            {sortOptions.find((o) => o.value === sortBy)?.label}
          </button>
          {showSort && (
            <div className="absolute right-0 top-full mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 z-10 min-w-[160px] overflow-hidden">
              {sortOptions.map((o) => (
                <button
                  key={o.value}
                  onClick={() => { setSortBy(o.value); setShowSort(false); }}
                  className={`block w-full text-left px-4 py-3 text-sm font-semibold transition-colors ${
                    sortBy === o.value ? "bg-black text-white" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="px-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-bold text-gray-800 mb-1">Nenhum produto encontrado</p>
            <p className="text-xs text-gray-400 mb-5">Tente outro termo ou categoria</p>
            <button
              onClick={() => { setSearch(""); setSelectedCategory(""); }}
              className="px-5 py-2.5 bg-black text-white text-sm font-bold rounded-2xl"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6 pb-4">
            {loading
              ? [1,2,3,4,5,6].map(i => <ProductSkeleton key={i} />)
              : filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
            }
          </div>
        )}
      </div>
    </div>
  );
}
