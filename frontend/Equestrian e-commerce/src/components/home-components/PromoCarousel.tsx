import { useState, useRef } from "react";
import NavButton from "../cart-components/NavButton";
import ProductCard from "../cart-components/ProductCard";
import type { Product } from "../../data/products";

export type ProductType = Product;

interface GenericPromoCarouselProps {
  bannerPosition?: "left" | "right";
  bannerImage: string;
  title: React.ReactNode;
  description: string;
  buttonText: string;
  buttonClassName?: string;
  products: ProductType[];
  onButtonClick?: () => void;
}

export default function GenericPromoCarousel({
  bannerPosition = "left",
  bannerImage,
  title,
  description,
  buttonText,
  buttonClassName = "bg-[#2ecc71] hover:bg-[#27ae60]",
  products,
  onButtonClick,
}: GenericPromoCarouselProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const productsPerPage = 2;
  const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));

  const visibleProducts = products.slice(
    currentPage * productsPerPage,
    (currentPage + 1) * productsPerPage
  );

  const handlePrevPage = () => {
    if (currentPage > 0) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) setCurrentPage(currentPage + 1);
  };

  const isBannerRight = bannerPosition === "right";
  const containerFlexDir = isBannerRight ? "lg:flex-row-reverse" : "lg:flex-row";
  const carouselMargin = isBannerRight ? "lg:-mr-28" : "lg:-ml-28";
  const navAlign = isBannerRight ? "justify-start lg:left-0" : "justify-end lg:-right-2";
  const bannerAlign = isBannerRight ? "items-end text-right" : "items-start text-left";

  return (
    <div className="w-full py-10 px-4 sm:px-6 font-sans">
      <div ref={carouselRef} className="max-w-7xl mx-auto">
        <div className={`flex flex-col items-stretch gap-6 lg:gap-0 relative ${containerFlexDir}`}>
          {/* BANNER */}
          <div className="w-full lg:w-[60%] relative min-h-[300px] sm:min-h-[420px] md:min-h-[520px] rounded-3xl overflow-hidden shadow-md group shrink-0">
            <img
              src={bannerImage}
              alt="Promo Banner"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className={`absolute inset-0 p-8 md:p-12 flex flex-col justify-end gap-4 z-10 ${bannerAlign}`}>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight leading-none drop-shadow-md">
                {title}
              </h2>

              <p className="text-sm md:text-base text-neutral-200 font-medium max-w-sm drop-shadow-xs">
                {description}
              </p>

              <button
                onClick={onButtonClick}
                className={`mt-2 text-white text-xs md:text-sm font-black uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${buttonClassName}`}
              >
                {buttonText}
              </button>
            </div>
          </div>

          {/* 2. CONTENEDOR DEL CAROUSEL SUPERPUESTO */}
          <div className={`w-full lg:w-[50%] flex flex-col z-20 justify-center relative ${carouselMargin}`}>
            <div className={`flex gap-2 mb-4 lg:mb-0 lg:absolute lg:-top-2 z-30 ${navAlign}`}>
              <NavButton
                direction="left"
                onClick={handlePrevPage}
                disabled={currentPage === 0}
              />
              <NavButton
                direction="right"
                onClick={handleNextPage}
                disabled={currentPage === totalPages - 1}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 items-stretch justify-items-center">
              {visibleProducts.map((product) => (
                <div key={product.id} className="animate-fade-in transition-all duration-500 w-full flex justify-center">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
