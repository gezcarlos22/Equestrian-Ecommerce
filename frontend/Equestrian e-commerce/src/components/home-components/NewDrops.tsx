import { useNavigate } from "react-router-dom";
import ProductCard from "../cart-components/ProductCard";
import { useProducts } from "../../context/ProductsContext";

interface NewDropsProps {
  onShopDropsClick?: () => void;
}

export default function NewDrops({ onShopDropsClick }: NewDropsProps) {
  const navigate = useNavigate();
  const { products: allProducts } = useProducts();

  const newBadgeProducts = allProducts.filter((p) => p.badge === "New");
  const remainingProducts = allProducts.filter((p) => p.badge !== "New");
  const products = [...newBadgeProducts, ...remainingProducts].slice(0, 8);

  const handleShopClick = () => {
    if (onShopDropsClick) {
      onShopDropsClick();
      return;
    }
    navigate("/shop");
  };

  return (
    <div className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Cabecera: Título a dos líneas y Botón de Acción a la derecha */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
          <div className="flex flex-col">
            <h2 className="text-4xl md:text-5xl font-black text-[#1c1c1c] uppercase tracking-tight leading-[0.95]">
              Don&apos;t miss out <br />
              <span className="text-[#1c1c1c]">New Drops</span>
            </h2>
          </div>

          <button
            onClick={handleShopClick}
            className="bg-[#4f6ef2] hover:bg-[#3b59d4] text-white text-[11px] md:text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-lg shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 cursor-pointer"
          >
            Shop New Drops
          </button>
        </div>

        {/* Cuadrícula de Productos (2 filas de 4 columnas en pantallas grandes) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
