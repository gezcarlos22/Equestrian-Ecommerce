import { useState, useRef } from "react";
import ProductCard from "./ProductCard";
import NavButton from "./NavButton";
import PageIndicator from "./PageIndicator";
import { useProducts } from "../../context/ProductsContext";

interface LikeCarouselProps {
  excludeProductId?: string;
}

export default function LikeCarousel({ excludeProductId }: LikeCarouselProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const { products: allProducts } = useProducts();

  const products = excludeProductId
    ? allProducts.filter((product) => product.id !== excludeProductId)
    : allProducts;

  const productsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));
  const safePage = currentPage >= totalPages ? 0 : currentPage;

  const visibleProducts = products.slice(
    safePage * productsPerPage,
    (safePage + 1) * productsPerPage
  );

  const handlePrevPage = () => {
    if (safePage > 0) {
      setCurrentPage(safePage - 1);
      carouselRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleNextPage = () => {
    if (safePage < totalPages - 1) {
      setCurrentPage(safePage + 1);
      carouselRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handlePageChange = (pageIndex: number) => {
    setCurrentPage(pageIndex);
    carouselRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div ref={carouselRef} className="flex flex-col gap-6 max-w-7xl mx-auto py-8">
      <div className="flex flex-row justify-between items-center">
        <h2 className="text-3xl md:text-4xl font-extrabold font-rubik">
          You may also like
        </h2>

        <div className="flex gap-2">
          <NavButton
            direction="left"
            onClick={handlePrevPage}
            disabled={safePage === 0}
          />
          <NavButton
            direction="right"
            onClick={handleNextPage}
            disabled={safePage === totalPages - 1}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <PageIndicator
        totalPages={totalPages}
        currentPage={safePage}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
