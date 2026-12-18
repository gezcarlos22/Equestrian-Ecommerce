import { useState } from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ProductBadge from "../cart-components/ProductBadge";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import ProductActions from "./ProductActions";
import ProductDescription from "./ProductDescription";
import ProductGallery from "./ProductGallery";
import { getAvailableStock, type Product } from "../../data/products";
import { useCart } from "../../context/CartContext";

interface ProductPreviewProps {
  product: Product;
}

const ProductPreview = ({ product }: ProductPreviewProps) => {
  const navigate = useNavigate();
  const { addToCart, getCartQuantity } = useCart();

  const initialSize =
    product.sizes.find((s) => s.label === product.defaultSize && s.stock > 0)?.label ??
    product.sizes.find((s) => s.stock > 0)?.label ??
    product.defaultSize;

  const [selectedColor, setSelectedColor] = useState<string>(
    product.defaultColor || product.colors[0]?.name || ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(initialSize);
  const [quantity, setQuantity] = useState<number>(1);
  const [buyError, setBuyError] = useState<string>("");

  const availableStock = getAvailableStock(product, selectedSize);

  const handleSizeChange = (sizeLabel: string) => {
    setSelectedSize(sizeLabel);
    setQuantity(1);
    setBuyError("");
  };

  const handleBuyItNow = () => {
    const existingInCart = getCartQuantity(product.id, selectedSize, selectedColor);
    const remaining = Math.max(
      0,
      Math.min(availableStock - existingInCart, product.stock - getCartQuantity(product.id))
    );

    if (remaining === 0 && existingInCart > 0) {
      navigate("/cart");
      return;
    }

    const result = addToCart(product.id, quantity, {
      size: selectedSize,
      color: selectedColor,
    });

    if (!result.ok) {
      setBuyError(result.message ?? "Unable to add item to cart.");
      return;
    }

    navigate("/cart");
  };

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={`${
          index < product.rating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-gray-200 text-gray-200"
        }`}
      />
    ));
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 mt-8 sm:mt-10 overflow-x-hidden">
      {/* Gallery */}
      <div className="w-full lg:w-2/3">
        <ProductGallery name={product.name} images={product.images} />
      </div>

      {/* Info panel */}
      <div className="w-full lg:w-1/3">
        <div className="p-4 sm:p-5 lg:sticky lg:top-5">
          <div className="mb-6">
            {product.badge && (
              <div className="relative inline-block mb-10">
                <ProductBadge type={product.badge} />
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold font-rubik mb-4">{product.name}</h1>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-blue mb-4">
              ${product.price.toFixed(2)}
            </h2>
            <div className="flex items-center gap-1 mb-4">{renderStars()}</div>
            <ProductDescription
              shortDescription={product.shortDescription}
              longDescription={product.description}
            />
            <ColorSelector
              colors={product.colors}
              selectedColor={selectedColor}
              onSelectColor={(colorName) => {
                setSelectedColor(colorName);
                setBuyError("");
              }}
            />
            <SizeSelector
              sizes={product.sizes}
              selectedSize={selectedSize}
              onSelectSize={handleSizeChange}
            />
          </div>

          <ProductActions
            productId={product.id}
            totalStock={product.stock}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            availableStock={availableStock}
            quantity={quantity}
            onQuantityChange={setQuantity}
          />

          <button
            type="button"
            onClick={handleBuyItNow}
            className="w-full py-4 bg-blue text-white rounded-xl font-medium mt-3 hover:bg-gray-800 transition-colors font-rubik mb-2 cursor-pointer"
          >
            BUY IT NOW
          </button>

          {buyError && (
            <p className="text-xs font-medium text-red-600 text-center mb-4">
              {buyError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductPreview;
