import { useState } from "react";
import { Check, ShoppingBag, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ProductBadge from "./ProductBadge";
import { useCart } from "../../context/CartContext";
import { useProducts } from "../../context/ProductsContext";
import type { Product } from "../../data/products";

interface ProductCardProps {
  product?: Product;
  id?: string | number;
  slug?: string;
  badge?: string | null;
  rating?: number;
  price?: number;
  title?: string;
  img?: string;
  stock?: number;
}

export default function ProductCard({
  product,
  id,
  slug,
  badge,
  rating,
  price,
  title,
  img,
  stock,
}: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart, getCartQuantity } = useCart();
  const { products } = useProducts();
  const [feedback, setFeedback] = useState<{ type: "added" | "error"; text: string } | null>(null);

  const resolvedProduct =
    product ??
    (id !== undefined ? products.find((p) => p.id === String(id)) : undefined);

  const resolvedId = resolvedProduct?.id ?? (id !== undefined ? String(id) : products[0]?.id ?? "1");
  const resolvedSlug = resolvedProduct?.slug ?? slug ?? resolvedId;
  const resolvedBadge = badge !== undefined ? badge : (resolvedProduct?.badge ?? null);
  const resolvedRating = rating ?? resolvedProduct?.rating ?? 4;
  const resolvedPrice = Number(price ?? resolvedProduct?.price ?? 95.5);
  const resolvedTitle = title ?? resolvedProduct?.name ?? "PRODUCT";
  const resolvedImg = img ?? resolvedProduct?.image ?? "/prod-png.png";
  const resolvedStock = stock ?? resolvedProduct?.stock ?? 0;

  const inCartQty = getCartQuantity(resolvedId);
  const isOutOfStock = resolvedStock <= 0;
  const isAtMaxStock = !isOutOfStock && inCartQty >= resolvedStock;

  const handleCardClick = () => {
    navigate(`/product/${resolvedSlug}`);
  };

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const result = addToCart(resolvedId, 1);
    if (result.ok) {
      setFeedback({ type: "added", text: "Added to cart" });
    } else {
      setFeedback({ type: "error", text: result.message ?? "Out of stock" });
    }
    window.setTimeout(() => setFeedback(null), 2000);
  };

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={`${
          index < resolvedRating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-gray-200 text-gray-200"
        }`}
      />
    ));
  };

  return (
    <div
      onClick={handleCardClick}
      className="w-full max-w-[300px] bg-white rounded-3xl p-3 shadow-md hover:shadow-xl transition-shadow duration-300 relative flex-shrink-0 cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="w-full aspect-square rounded-2xl bg-gray-100 flex items-center justify-center relative mb-3">
          <img
            src={resolvedImg}
            alt={resolvedTitle}
            className="w-full h-full object-cover rounded-2xl"
          />

          {resolvedBadge && <ProductBadge type={resolvedBadge} />}

          <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex flex-row justify-center items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
            {renderStars()}
          </div>
        </div>

        <div className="mt-4 px-1">
          <h3 className="font-extrabold font-rubik text-black text-lg sm:text-xl text-center line-clamp-2 min-h-[3.2rem] flex items-center justify-center">
            {resolvedTitle}
          </h3>
          <p className="text-xl text-center font-open-sans text-black font-bold mt-1">
            ${resolvedPrice.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="mt-3 px-1 pb-1">
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock || isAtMaxStock}
          className={`w-full py-2.5 px-4 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
            isOutOfStock || isAtMaxStock
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : feedback?.type === "added"
              ? "bg-green-600 text-white"
              : "bg-black text-white hover:bg-[#4A69E2] cursor-pointer"
          }`}
        >
          {feedback?.type === "added" ? (
            <>
              <Check size={15} />
              {feedback.text}
            </>
          ) : isOutOfStock ? (
            "Out of Stock"
          ) : isAtMaxStock ? (
            "Max Stock in Cart"
          ) : (
            <>
              <ShoppingBag size={15} />
              Add to Cart
            </>
          )}
        </button>

        {feedback?.type === "error" && (
          <p className="text-[11px] text-red-600 text-center font-medium mt-1">
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
}
