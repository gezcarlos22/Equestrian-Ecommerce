import { useEffect, useState } from "react";
import { Check, Heart } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useFavorites } from "../../context/FavoritesContext";

interface ProductActionsProps {
  productId: string;
  totalStock: number;
  selectedSize: string;
  selectedColor: string;
  availableStock: number;
  quantity: number;
  onQuantityChange: (nextQty: number) => void;
}

const ProductActions = ({
  productId,
  totalStock,
  selectedSize,
  selectedColor,
  availableStock,
  quantity,
  onQuantityChange,
}: ProductActionsProps) => {
  const { addToCart, getCartQuantity } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const inVariantCart = getCartQuantity(productId, selectedSize, selectedColor);
  const inProductCart = getCartQuantity(productId);
  const remainingStock = Math.max(
    0,
    Math.min(availableStock - inVariantCart, totalStock - inProductCart)
  );
  const favorited = isFavorite(productId);

  useEffect(() => {
    if (remainingStock > 0 && quantity > remainingStock) {
      onQuantityChange(remainingStock);
    } else if (remainingStock === 0 && quantity !== 1) {
      onQuantityChange(1);
    }
  }, [remainingStock, quantity, onQuantityChange]);

  const increment = () => {
    if (quantity < remainingStock) {
      onQuantityChange(quantity + 1);
    }
  };

  const decrement = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    const result = addToCart(productId, quantity, {
      size: selectedSize,
      color: selectedColor,
    });
    if (result.ok) {
      setFeedback({
        type: "success",
        text: `Added ${result.added} item(s) to your bag.`,
      });
      onQuantityChange(1);
    } else {
      setFeedback({
        type: "error",
        text: result.message ?? "Unable to add item to cart.",
      });
    }
    window.setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="flex flex-col gap-2 w-full max-w-xl font-sans mt-4">
      <div className="flex items-center justify-between text-xs font-medium text-neutral-600">
        <span>
          {remainingStock > 0
            ? `${remainingStock} unit(s) available for size ${selectedSize}`
            : availableStock === 0
            ? `Size ${selectedSize} is out of stock`
            : `All ${availableStock} available unit(s) are already in your bag`}
        </span>
        {inVariantCart > 0 && (
          <span className="text-[#4A69E2] font-bold">{inVariantCart} in bag</span>
        )}
      </div>

      <div className="flex items-center gap-3 w-full">
        {/* 1. Selector de Cantidad */}
        <div className="flex items-center justify-between border border-neutral-400 bg-neutral-100/50 rounded-xl px-3 h-14 w-28 shrink-0">
          <button
            type="button"
            onClick={decrement}
            disabled={quantity <= 1 || remainingStock === 0}
            className="text-xl font-medium text-neutral-600 hover:text-neutral-900 disabled:opacity-40 transition-colors px-1 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Disminuir cantidad"
          >
            −
          </button>

          <span className="text-lg font-normal text-neutral-800 select-none w-8 text-center">
            {quantity}
          </span>

          <button
            type="button"
            onClick={increment}
            disabled={quantity >= remainingStock || remainingStock === 0}
            className="text-xl font-medium text-neutral-600 hover:text-neutral-900 disabled:opacity-40 transition-colors px-1 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Aumentar cantidad"
          >
            +
          </button>
        </div>

        {/* 2. Botón Add to Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={remainingStock === 0}
          className={`flex-1 font-black text-sm tracking-wider uppercase rounded-xl h-14 transition-colors shadow-sm flex items-center justify-center gap-2 ${
            remainingStock === 0
              ? "bg-neutral-300 text-neutral-500 cursor-not-allowed"
              : feedback?.type === "success"
              ? "bg-green-600 text-white"
              : "bg-[#1e1f21] hover:bg-neutral-800 text-white cursor-pointer"
          }`}
        >
          {feedback?.type === "success" ? (
            <>
              <Check size={18} />
              Added
            </>
          ) : remainingStock === 0 ? (
            "Out of Stock"
          ) : (
            "Add to Cart"
          )}
        </button>

        {/* 3. Botón de Favorito */}
        <button
          type="button"
          onClick={() => toggleFavorite(productId)}
          className={`rounded-xl h-14 w-14 shrink-0 flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer ${
            favorited ? "bg-red-500 hover:bg-red-600" : "bg-[#1e1f21] hover:bg-neutral-800"
          }`}
          aria-label={favorited ? "Quitar de favoritos" : "Añadir a favoritos"}
        >
          <Heart
            size={20}
            fill={favorited ? "#ffffff" : "none"}
            stroke="#ffffff"
            className="transition-colors duration-200"
          />
        </button>
      </div>

      {feedback && (
        <p
          className={`text-xs font-medium ${
            feedback.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
};

export default ProductActions;
