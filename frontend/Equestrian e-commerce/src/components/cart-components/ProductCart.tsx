import { Heart, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFavorites } from "../../context/FavoritesContext";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  productName: string;
}

interface ProductCartProps {
  productId: string;
  slug: string;
  title: string;
  description: string[];
  size: string;
  color?: string;
  quantity: number;
  availableStock: number;
  price: number;
  imageUrl: string;
  onQuantityChange: (nextQty: number) => void;
  onDelete: () => void;
}

const DeleteModal = ({ isOpen, onClose, onConfirm, productName }: DeleteModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
        <div className="flex flex-row gap-2">
          <Trash2 className="w-6 h-6 text-black" />
          <h3 className="text-xl font-bold font-rubik mb-2">Confirm deletion</h3>
        </div>

        <p className="text-gray-600 mb-6">
          Are you sure you want to remove <span className="font-semibold">{productName}</span> from your cart?
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const ProductCart = ({
  productId,
  slug,
  title,
  description,
  size,
  color,
  quantity,
  availableStock,
  price,
  imageUrl,
  onQuantityChange,
  onDelete,
}: ProductCartProps) => {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  const favorited = isFavorite(productId);
  const lineTotal = price * quantity;

  const handleProductNavigate = () => {
    navigate(`/product/${slug}`);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-8 w-full pb-6 border-b border-gray-100 last:border-b-0 last:pb-0">
        {/* Imagen */}
        <div
          onClick={handleProductNavigate}
          className="h-[160px] w-full sm:h-[180px] sm:w-[180px] bg-gray-100 rounded-3xl flex-shrink-0 overflow-hidden cursor-pointer"
        >
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover rounded-3xl hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Contenedor de información */}
        <div className="flex justify-between items-start w-full gap-4">
          {/* Columna izquierda */}
          <div className="flex flex-col justify-between gap-4 flex-1">
            <div className="flex flex-col">
              <div className="flex flex-col gap-1 mb-2 font-medium">
                <button
                  type="button"
                  onClick={handleProductNavigate}
                  className="text-left text-lg font-extrabold font-rubik hover:text-[#4A69E2] transition-colors cursor-pointer"
                >
                  {title}
                </button>
                {description.map((desc, index) => (
                  <span key={index} className="text-sm text-neutral-500">
                    {desc}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600 mt-1">
                <span>Size {size}</span>
                {color && <span>Color {color}</span>}
                <span className="text-xs text-neutral-400">
                  ({availableStock} in stock)
                </span>
              </div>

              {/* Control de Cantidad */}
              <div className="flex items-center gap-3 mt-3">
                <span className="text-sm text-gray-600">Quantity</span>
                <div className="flex items-center border border-gray-300 rounded-xl px-2 py-1 gap-3">
                  <button
                    type="button"
                    onClick={() => onQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="w-6 h-6 flex items-center justify-center text-base font-bold text-gray-700 hover:text-black disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="text-sm font-bold text-black min-w-[1.25rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuantityChange(quantity + 1)}
                    disabled={quantity >= availableStock}
                    className="w-6 h-6 flex items-center justify-center text-base font-bold text-gray-700 hover:text-black disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-3 text-gray-600">
              <button
                type="button"
                onClick={() => toggleFavorite(productId)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                aria-label="Toggle favorite"
              >
                <Heart
                  className={`w-6 h-6 transition-colors ${
                    favorited ? "fill-red-500 text-red-500" : "text-gray-600"
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                aria-label="Remove product"
              >
                <Trash2 className="w-6 h-6 text-gray-600 hover:text-red-500 transition-colors" />
              </button>
            </div>
          </div>

          {/* Precio */}
          <div className="flex flex-col items-end flex-shrink-0">
            <span className="text-lg font-extrabold font-rubik text-blue-600">
              ${lineTotal.toFixed(2)}
            </span>
            {quantity > 1 && (
              <span className="text-xs text-neutral-500 font-open-sans">
                ${price.toFixed(2)} each
              </span>
            )}
          </div>
        </div>
      </div>

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={onDelete}
        productName={title}
      />
    </>
  );
};

export default ProductCart;
