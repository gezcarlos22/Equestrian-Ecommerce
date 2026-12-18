import { useState, useMemo } from "react";
import Pagination from "./Pagination";
import FilterSidebar, { type FilterState } from "./FilterSidebar";
import ProductCard from "../cart-components/ProductCard";
import { useProducts } from "../../context/ProductsContext";
import type { Product } from "../../data/products";

export default function ShopProducts({ apiProducts }: { apiProducts?: Product[] }) {
  const { products: contextProducts } = useProducts();
  const products = apiProducts ?? contextProducts;
  const [filters, setFilters] = useState<FilterState>({
    refineBy: "All",
    categories: [],
    products: [],
    gender: [],
    size: "",
    color: "",
    minPrice: 0,
    maxPrice: 1000,
  });

  const [currentPage, setCurrentPage] = useState<number>(1);
  const productsPerPage = 9;

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (filters.refineBy !== "All" && product.badge !== filters.refineBy) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false;
      if (filters.products.length > 0 && !filters.products.includes(product.productType)) return false;
      if (filters.gender.length > 0 && !filters.gender.includes(product.gender)) return false;
      if (
        filters.size !== "" &&
        !product.sizes.some((s) => s.label === filters.size && s.stock > 0)
      ) {
        return false;
      }
      if (
        filters.color !== "" &&
        !product.colors.some((c) => c.hex.toLowerCase() === filters.color.toLowerCase())
      ) {
        return false;
      }
      if (product.price < filters.minPrice || product.price > filters.maxPrice) return false;
      return true;
    });
  }, [filters, products]);

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const displayedProducts = useMemo(() => {
    const startIndex = (activePage - 1) * productsPerPage;
    return filteredProducts.slice(startIndex, startIndex + productsPerPage);
  }, [filteredProducts, activePage]);

  return (
    <div className="w-full min-h-screen py-10 font-sans overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto flex flex-col gap-8 px-2 sm:px-4">
        <header className="w-full text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-neutral-900">
            Shop All Our Products
          </h1>
        </header>

        <div className="w-full flex flex-col md:flex-row gap-6 items-start">
          <FilterSidebar
            filters={filters}
            setFilters={(val) => {
              setFilters(val);
              setCurrentPage(1);
            }}
          />

          <main className="flex-1 w-full flex flex-col justify-between h-full">
            {displayedProducts.length === 0 ? (
              <div className="w-full text-center py-20 bg-white rounded-3xl shadow-xs text-neutral-500 font-bold">
                No products found matching the selected filters.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                <Pagination
                  currentPage={activePage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
