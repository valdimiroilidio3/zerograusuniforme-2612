import { useState } from "react";
import { Link } from "wouter";
import { Heart } from "lucide-react";
import { useCartStore } from "@/lib/store";
import type { Product } from "@/lib/data";
import { getProductImage } from "@/lib/data";
import { toast } from "sonner";

interface Props {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: Props) => {
  const { toggleWishlist, isInWishlist } = useCartStore();
  const inWishlist = isInWishlist(product.id);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    toast(inWishlist ? "Removido dos favoritos" : "Adicionado aos favoritos ♥");
  };

  const swatches = product.colors.slice(0, 5);
  const extra = product.colors.length - 5;

  // Active color for preview
  const activeColor = hoveredColor ?? product.colors[0]?.name;
  const displayImage = getProductImage(product, activeColor);

  return (
    <Link href={`/produto/${product.id}`} className="block card-press">
      <div style={{ animationDelay: `${index * 60}ms` }}>
        {/* Image */}
        <div className="relative rounded-2xl overflow-hidden bg-white aspect-square">
          <img
            src={displayImage}
            alt={product.name}
            className="img-zoom w-full h-full object-contain"
            loading="lazy"
            key={displayImage}
          />

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm active:scale-90 transition-transform"
          >
            <Heart
              size={13}
              strokeWidth={2}
              className={inWishlist ? "fill-[#1D4ED8] text-[#1D4ED8]" : "text-gray-500"}
            />
          </button>
        </div>

        {product.photoCredit && <p className="mt-1 text-[9px] text-gray-500">Foto de referência · {product.photoCredit.author} · {product.photoCredit.license}</p>}
        {/* Info */}
        <div className="pt-2 px-0.5">
          {/* Color swatches — hover to preview */}
          <div className="flex items-center gap-1 mb-1.5">
            {swatches.map((c) => (
              <button
                key={c.name}
                title={c.name}
                onMouseEnter={() => setHoveredColor(c.name)}
                onMouseLeave={() => setHoveredColor(null)}
                onTouchStart={(e) => { e.preventDefault(); setHoveredColor(c.name); }}
                onTouchEnd={() => setHoveredColor(null)}
                onClick={(e) => e.preventDefault()}
                className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-transform ${
                  activeColor === c.name ? "border-black scale-110" : "border-transparent"
                }`}
                style={{ background: c.hex, boxShadow: "0 0 0 1px rgba(0,0,0,0.1)" }}
              />
            ))}
            {extra > 0 && (
              <span className="text-[9px] text-gray-400 font-bold">+{extra}</span>
            )}
          </div>

          <p className="text-[13px] font-black" style={{ color: "#1D4ED8" }}>
            {product.price.toLocaleString()} MT
          </p>
          <p className="text-[11px] font-bold text-gray-800 line-clamp-2 mt-0.5 leading-tight">
            {product.name}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
