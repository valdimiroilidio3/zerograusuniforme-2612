import { Link } from "wouter";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { products } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import { toast } from "sonner";

export default function Wishlist() {
  const { wishlist, toggleWishlist, addItem } = useCartStore();
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  if (wishlist.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-5 px-6 page-enter">
        <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center">
          <Heart size={34} strokeWidth={1.5} className="text-gray-300" />
        </div>
        <div className="text-center">
          <p className="font-black text-lg mb-1">Lista vazia</p>
          <p className="text-sm text-gray-400">Guarde os seus produtos favoritos</p>
        </div>
        <Link href="/produtos">
          <button className="px-6 py-3.5 bg-black text-white text-sm font-bold rounded-2xl">
            EXPLORAR PRODUTOS
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-safe page-enter">
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between mb-4">
          <p className="text-base font-black">{wishlist.length} favorito{wishlist.length !== 1 ? "s" : ""}</p>
          <div className="flex gap-2">
            <button
              onClick={() => { wishlistProducts.forEach((p) => addItem(p, p.sizes[0], p.colors[0]?.name || "")); toast.success("Todos adicionados ao carrinho"); }}
              className="flex items-center gap-1.5 px-3 py-2 bg-black text-white rounded-xl text-xs font-bold"
            >
              <ShoppingBag size={12} /> Tudo no carrinho
            </button>
            <button
              onClick={() => { wishlist.forEach((id) => toggleWishlist(id)); toast("Lista limpa"); }}
              className="w-8 h-8 flex items-center justify-center rounded-xl bg-white shadow-sm text-gray-400 hover:text-red-500"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {wishlistProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
