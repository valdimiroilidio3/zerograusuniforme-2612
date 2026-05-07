// Hook that loads products/categories from DB, falls back to static data.ts
import { useState, useEffect } from "react";
import { productsApi, categoriesApi, type ApiProduct, type ApiCategory } from "./api";
import { products as staticProducts, categories as staticCategories, type Product, type Category } from "./data";

/** Converts DB product → local Product shape */
export function apiToProduct(p: ApiProduct): Product {
  return {
    id:            p.id,
    name:          p.name,
    description:   p.description,
    price:         p.price,
    originalPrice: p.originalPrice ?? undefined,
    image:         p.image,
    category:      p.category,
    sizes:         p.sizes,
    colors:        p.colors,
    rating:        p.rating,
    reviews:       p.reviews,
    inStock:       p.inStock,
    featured:      p.featured,
    tags:          [],
  };
}

interface UseProductsResult {
  products: Product[];
  loading: boolean;
  fromDb: boolean;
}

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>(staticProducts);
  const [loading, setLoading]   = useState(true);
  const [fromDb, setFromDb]     = useState(false);

  useEffect(() => {
    let cancelled = false;
    productsApi.list()
      .then((rows) => {
        if (cancelled) return;
        if (rows.length > 0) {
          setProducts(rows.map(apiToProduct));
          setFromDb(true);
        }
        // if DB empty, keep static fallback
      })
      .catch(() => { /* keep static */ })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { products, loading, fromDb };
}

/** Single product lookup — checks DB first, falls back to static */
export function useProduct(id: string) {
  const { products, loading } = useProducts();
  return {
    product: products.find((p) => p.id === id) ?? null,
    loading,
  };
}

// ── Categories ─────────────────────────────────────────────────────────────

function apiToCategory(c: ApiCategory): Category {
  return {
    id:          c.slug,   // loja usa slug como id
    name:        c.name,
    description: c.description,
    image:       c.image,
    slug:        c.slug,
    count:       0,
  };
}

interface UseCategoriesResult {
  categories: Category[];
  loading: boolean;
  rawCategories: ApiCategory[]; // admin usa id real
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>(staticCategories);
  const [rawCategories, setRaw]     = useState<ApiCategory[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    let cancelled = false;
    categoriesApi.list()
      .then((rows) => {
        if (cancelled) return;
        if (rows.length > 0) {
          setCategories(rows.map(apiToCategory));
          setRaw(rows);
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { categories, rawCategories, loading };
}
