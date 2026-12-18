import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductCart from "./ProductCart";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const ShoppingCart = () => {
  const {
    items,
    totalItems,
    subtotal,
    deliveryCost,
    promoCode,
    discountAmount,
    total,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [discountInput, setDiscountInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [stockError, setStockError] = useState<string>("");
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: "/checkout",
          message: "Inicia sesión o regístrate para completar tu compra.",
        },
      });
      return;
    }
    navigate("/checkout");
  };

  const handleApplyCode = () => {
    const result = applyPromoCode(discountInput);
    setPromoFeedback({
      ok: result.ok,
      text: result.message ?? "",
    });
    if (result.ok) {
      setDiscountInput("");
    }
  };

  const handleQuantityChange = (
    productId: string,
    size: string,
    color: string,
    nextQty: number
  ) => {
    const res = updateQuantity(productId, size, color, nextQty);
    if (!res.ok && res.message) {
      setStockError(res.message);
      window.setTimeout(() => setStockError(""), 2500);
    } else {
      setStockError("");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 mt-10 overflow-x-hidden">
      {/* Contenedor de Productos */}
      <div className="lg:w-2/3 w-full">
        <div className="bg-white rounded-3xl shadow-sm p-5 sm:p-7">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold font-rubik mb-2">Your Bag</h2>
            <p className="text-md text-black font-open-sans">
              Items in your bag are not reserved - check out now to make them yours.
            </p>
          </div>

          {stockError && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {stockError}
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-4">
              <p className="text-neutral-600 font-open-sans text-base">
                Your shopping bag is currently empty.
              </p>
              <Link
                to="/shop"
                className="px-6 py-3 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl font-rubik font-bold text-sm uppercase tracking-wider transition-colors"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <ProductCart
                  key={`${item.productId}-${item.size}-${item.color}`}
                  productId={item.productId}
                  slug={item.product.slug}
                  title={item.product.name}
                  description={[item.product.shortDescription, item.product.category]}
                  size={item.size}
                  color={item.color}
                  quantity={item.quantity}
                  availableStock={item.availableStock}
                  price={item.product.price}
                  imageUrl={item.product.image}
                  onQuantityChange={(nextQty) =>
                    handleQuantityChange(item.productId, item.size, item.color, nextQty)
                  }
                  onDelete={() => removeFromCart(item.productId, item.size, item.color)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Contenedor de Orden de Compra */}
      <div className="lg:w-1/3 w-full">
        <div className="p-5 sticky top-28">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold font-rubik mb-4">Order Summary</h2>

            <div className="flex justify-between mb-3 text-sm text-gray-700">
              <span className="font-open-sans font-bold text-black">
                {totalItems} ITEM{totalItems !== 1 ? "S" : ""}
              </span>
              <span className="font-bold text-black">${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mb-3 text-sm text-gray-700">
              <span className="font-open-sans font-bold text-black">Delivery</span>
              <span className="font-bold text-black">
                {items.length === 0
                  ? "$0.00"
                  : deliveryCost === 0
                  ? "FREE"
                  : `$${deliveryCost.toFixed(2)}`}
              </span>
            </div>

            <div className="flex justify-between mb-3 text-sm text-gray-700">
              <span className="font-open-sans font-bold text-black">Discount</span>
              <span className="font-bold text-black">
                {discountAmount > 0 ? `-$${discountAmount.toFixed(2)}` : "-"}
              </span>
            </div>

            <div className="flex justify-between mt-4 pt-4 border-t border-gray-300 font-semibold text-base">
              <span className="text-2xl font-extrabold">Total</span>
              <span className="text-2xl font-extrabold text-blue">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckoutClick}
            disabled={items.length === 0}
            className="w-full py-4 bg-blue text-white rounded-xl font-medium mt-2 hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors font-rubik mb-2 cursor-pointer"
          >
            CHECKOUT
          </button>
          {!isAuthenticated && items.length > 0 && (
            <p className="text-xs text-neutral-600 text-center font-open-sans mb-4">
              Sign in or create an account on the next step to complete your purchase.
            </p>
          )}

          {/* Promo Code Section */}
          <div className="mb-6">
            <p className="text-sm text-black font-open-sans mb-2">
              Use a promo code (e.g. CLUB15)
            </p>
            <div className="flex flex-row gap-2">
              <input
                type="text"
                placeholder="DISCOUNT CODE"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-black font-open-sans bg-white"
              />
              <button
                type="button"
                onClick={handleApplyCode}
                className="px-6 py-3 bg-black border border-black text-white rounded-xl text-sm font-medium hover:bg-white hover:text-black transition-colors font-open-sans whitespace-nowrap cursor-pointer"
              >
                APPLY
              </button>
            </div>
            {promoFeedback && (
              <p
                className={`mt-2 text-xs font-open-sans ${
                  promoFeedback.ok ? "text-green-600" : "text-red-600"
                }`}
              >
                {promoFeedback.text}
              </p>
            )}
            {promoCode && (
              <div className="mt-2 flex items-center justify-between text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg">
                <span>Active promo: {promoCode}</span>
                <button
                  type="button"
                  onClick={() => {
                    removePromoCode();
                    setPromoFeedback(null);
                  }}
                  className="underline font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;
