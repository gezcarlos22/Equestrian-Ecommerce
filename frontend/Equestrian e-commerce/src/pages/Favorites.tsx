import { useState } from "react";
import { Heart, ShoppingBag, ArrowRight, Check, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";
import { useProducts } from "../context/ProductsContext";
import { useCart } from "../context/CartContext";
import ProductBadge from "../components/cart-components/ProductBadge";

export default function Favorites() {
  const { favorites, removeFavorite, loading } = useFavorites();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  // Single source of truth: resolve favorite IDs against live ProductsContext
  const favoriteProducts = favorites
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleAddToCart = (product: (typeof favoriteProducts)[number]) => {
    if (product.stock <= 0) return;
    const defaultSize = product.sizes?.[0]?.label ?? "M";
    const defaultColor = product.colors?.[0]?.name ?? "Black";
    addToCart(product.id, 1, { size: defaultSize, color: defaultColor });
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  return (
    <section className="py-8 sm:py-12 min-h-[65vh]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-rubik font-bold uppercase tracking-widest text-[#4A69E2] mb-1">
            Saved Items
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-rubik font-extrabold uppercase text-[#232321] tracking-tight">
            My Favorites
          </h1>
        </div>
        {favoriteProducts.length > 0 && (
          <p className="text-sm font-open-sans text-neutral-600">
            {favoriteProducts.length}{" "}
            {favoriteProducts.length === 1 ? "saved product" : "saved products"}
          </p>
        )}
      </div>

      {/* Loading */}
      {loading && favoriteProducts.length === 0 ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <span className="w-10 h-10 rounded-full border-4 border-[#4A69E2] border-t-transparent animate-spin" />
        </div>
      ) : favoriteProducts.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-neutral-200 p-8 sm:p-14 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#E7E7E3] flex items-center justify-center mx-auto mb-5">
            <Heart size={30} className="text-[#232321]" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-rubik font-extrabold uppercase text-[#232321] mb-3">
            Your favorites list is empty
          </h2>
          <p className="text-sm sm:text-base font-open-sans text-neutral-600 mb-7 max-w-md mx-auto">
            Explore our equestrian collection and tap the heart icon on any item
            you love to save it here for later.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl font-rubik font-bold text-xs sm:text-sm uppercase tracking-wider transition-all active:scale-[0.98]"
          >
            <span>Explore Catalog</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        /* Responsive Grid: 1 col mobile, 2 tablet, 3-4 desktop */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favoriteProducts.map((product) => {
            const isOutOfStock = product.stock <= 0;
            const isJustAdded = Boolean(addedIds[product.id]);

            return (
              <div
                key={product.id}
                className="w-full bg-white rounded-3xl p-3 shadow-md hover:shadow-xl transition-shadow duration-300 relative flex flex-col justify-between"
              >
                <div>
                  {/* Image & Remove Favorite */}
                  <div className="w-full aspect-square rounded-2xl bg-gray-100 flex items-center justify-center relative mb-3">
                    <Link
                      to={`/product/${product.slug ?? product.id}`}
                      className="w-full h-full block"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover rounded-2xl"
                      />
                    </Link>

                    {product.badge && <ProductBadge type={product.badge} />}

                    <button
                      type="button"
                      onClick={() => removeFavorite(product.id)}
                      className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center text-red-500 transition-transform active:scale-90 cursor-pointer"
                      aria-label={`Remove ${product.name} from favorites`}
                      title="Remove from favorites"
                    >
                      <Heart size={18} className="fill-red-500 text-red-500" />
                    </button>

                    <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex flex-row justify-center items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={16}
                          className={
                            index < (product.rating ?? 4)
                              ? "fill-yellow-400 text-yellow-400"
                              : "fill-gray-200 text-gray-200"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="mt-4 px-1">
                    <Link
                      to={`/product/${product.slug ?? product.id}`}
                      className="font-extrabold font-rubik text-black text-lg sm:text-xl text-center line-clamp-2 min-h-[3.2rem] flex items-center justify-center hover:text-[#4A69E2] transition-colors"
                    >
                      {product.name}
                    </Link>

                    <div className="flex items-baseline justify-center gap-2 mt-1">
                      <span className="text-xl font-open-sans text-black font-bold">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.regularPrice &&
                        product.regularPrice > product.price && (
                          <span className="font-open-sans text-xs text-neutral-400 line-through">
                            ${product.regularPrice.toFixed(2)}
                          </span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3 px-1 pb-1">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleAddToCart(product)}
                    className={`w-full py-2.5 px-4 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                      isOutOfStock
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : isJustAdded
                        ? "bg-[#34C759] text-white"
                        : "bg-[#232321] hover:bg-[#4A69E2] text-white cursor-pointer active:scale-[0.98]"
                    }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check size={15} />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={15} />
                        <span>
                          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
