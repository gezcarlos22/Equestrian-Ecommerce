import { useMemo, useState } from "react";
import { ArrowUp, MoreHorizontal, PlusCircle, X } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useProducts } from "../../context/ProductsContext";
import Pagination from "../../components/shop-components/Pagination";

const PRODUCTS_PER_PAGE = 9;

export default function AdminProducts() {
  const { products, deleteProduct } = useProducts();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const safePage = currentPage > totalPages ? 1 : currentPage;

  const visibleProducts = useMemo(() => {
    const start = (safePage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const handleClearCategory = () => {
    setSearchParams({});
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            All Products
          </h1>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <p className="text-xs font-open-sans text-neutral-600">
              Home &gt; All Products{activeCategory ? ` > ${activeCategory}` : ""}
            </p>
            {activeCategory && (
              <button
                type="button"
                onClick={handleClearCategory}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#4A69E2]/15 text-[#4A69E2] text-[11px] font-rubik font-bold cursor-pointer"
              >
                <span>{activeCategory}</span>
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/products/new")}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider shadow-sm transition-colors self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle size={16} />
          <span>ADD NEW PRODUCT</span>
        </button>
      </div>

      {/* Grid of Products */}
      {visibleProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-xs border border-neutral-200/60">
          <p className="text-sm font-open-sans text-neutral-600 mb-4">
            No products found in this category.
          </p>
          <button
            type="button"
            onClick={() => navigate("/admin/products/new")}
            className="px-5 py-2.5 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Create Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleProducts.map((product) => {
            const stockProgress = Math.min(100, Math.max(8, (product.stock / 20) * 100));

            return (
              <div
                key={product.id}
                onClick={() => navigate(`/admin/products/${product.id}`)}
                className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60 hover:shadow-md transition-shadow flex flex-col justify-between gap-4 cursor-pointer relative"
              >
                {/* Top info */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-16 h-16 rounded-xl object-cover bg-neutral-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold font-rubik text-[#232321] truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs font-open-sans text-neutral-500">
                        {product.category}
                      </p>
                      <p className="text-sm font-extrabold font-rubik text-[#232321] mt-1">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Card Options Menu */}
                  <div
                    className="relative shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === product.id ? null : product.id))
                      }
                      className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 cursor-pointer"
                      aria-label="Product options"
                    >
                      <MoreHorizontal size={16} />
                    </button>

                    {openMenuId === product.id && (
                      <div className="absolute right-0 top-9 w-36 bg-white rounded-xl shadow-lg border border-neutral-200 py-1.5 z-20">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            navigate(`/admin/products/${product.id}`);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-rubik font-bold text-[#232321] hover:bg-neutral-100 cursor-pointer"
                        >
                          Edit Product
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            navigate(`/product/${product.slug}`);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-rubik font-bold text-[#4A69E2] hover:bg-neutral-100 cursor-pointer"
                        >
                          View in Store
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            deleteProduct(product.id);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-rubik font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <p className="text-xs font-rubik font-bold text-[#232321] mb-1">
                    Summary
                  </p>
                  <p className="text-xs font-open-sans text-neutral-500 line-clamp-2 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Sales & Remaining Products */}
                <div className="border border-neutral-200 rounded-xl p-3 flex flex-col gap-2 text-xs font-open-sans">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-600 font-medium">Sales</span>
                    <span className="inline-flex items-center gap-1 font-rubik font-bold text-[#232321]">
                      <ArrowUp size={13} className="text-[#FFA52F]" />
                      {product.salesCount ?? 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1 border-t border-neutral-100">
                    <span className="text-neutral-600 font-medium shrink-0">
                      Remaining Products
                    </span>
                    <div className="flex items-center gap-2 flex-1 justify-end">
                      <div className="w-16 h-1.5 rounded-full bg-neutral-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FFA52F]"
                          style={{ width: `${stockProgress}%` }}
                        />
                      </div>
                      <span className="font-rubik font-bold text-[#232321] w-7 text-right">
                        {product.stock}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
