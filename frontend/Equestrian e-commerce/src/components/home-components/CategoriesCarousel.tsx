import { useState, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import NavButton from "../cart-components/NavButton";

interface CategoryItem {
  id: number;
  title: string;
  image: string;
  link?: string;
}

export default function CategoriesCarousel() {
  const [currentPage, setCurrentPage] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const categories: CategoryItem[] = [
    { id: 1, title: "Horse Equipment", image: "/categ1.jpg" },
    { id: 2, title: "Rider Gear", image: "/categ2.jpg" },
    { id: 3, title: "Horse Care", image: "/categ3.jpg" },
    { id: 4, title: "Riding Apparel", image: "/categ4.jpg" },
  ];

  const itemsPerPage = 2;
  const totalPages = Math.ceil(categories.length / itemsPerPage);

  const visibleCategories = categories.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePrevPage = () => {
    if (currentPage > 0) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) setCurrentPage(currentPage + 1);
  };

  return (
    <section className="w-full py-10 px-4 sm:px-6 font-sans">
      <div ref={carouselRef} className="max-w-7xl mx-auto flex flex-col gap-10">
        
        {/* Cabecera con título oscuro */}
        <div className="flex justify-between items-center">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-neutral-900">
            Categories
          </h2>
          
          <div className="flex gap-2 lg:hidden">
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
        </div>

        {/* 
          1. CONTENEDOR PARA ESCRITORIO (lg)
          Contiene las 4 categorías en línea dentro de una cápsula con borde negro grueso
        */}
        <div className="hidden lg:block border-4 border-neutral-900 p-2 rounded-[3.6rem] overflow-hidden bg-neutral-900">
          <div className="grid grid-cols-4 items-stretch gap-1">
            {categories.map((category, index) => {
              const isFirst = index === 0;
              const isLast = index === categories.length - 1;

              const roundedClass = isFirst 
                ? "rounded-l-[3.5rem]" 
                : isLast 
                ? "rounded-r-[3.5rem]" 
                : "rounded-none";

              return (
                <div
                  key={category.id}
                  className={`relative h-[500px] overflow-hidden group ${roundedClass}`}
                >
                  <img
                    src={category.image}
                    alt={category.title}
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  
                  <div className="absolute inset-0 p-8 flex justify-between items-end z-10">
                    <h3 className="text-xl xl:text-2xl font-black uppercase tracking-tight leading-none text-white max-w-[180px] drop-shadow-md">
                      {category.title}
                    </h3>
                    <a
                      href={category.link || "#"}
                      className="w-10 h-10 xl:w-12 xl:h-12 bg-white hover:bg-neutral-100 text-neutral-900 rounded-xl flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 shrink-0"
                    >
                      <ArrowUpRight size={20} strokeWidth={2.5} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 
          2. CONTENEDOR RESPONSIVO PARA MOBILE/TABLET
          Cápsula con borde negro que encierra el slider responsivo
        */}
        <div className="block lg:hidden border-4 border-neutral-900 p-2 rounded-[2.6rem] overflow-hidden bg-neutral-900">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {visibleCategories.map((category, index) => {
              // Ajuste de curvas internas para dispositivos móviles
              const roundedClass = index === 0 
                ? "rounded-t-[2.5rem] sm:rounded-l-[2.5rem] sm:rounded-tr-none" 
                : "rounded-b-[2.5rem] sm:rounded-r-[2.5rem] sm:rounded-bl-none";

              return (
                <div
                  key={category.id}
                  className={`relative h-[380px] overflow-hidden group ${roundedClass} animate-fade-in`}
                >
                  <img
                    src={category.image}
                    alt={category.title}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-0 p-8 flex justify-between items-end z-10">
                    <h3 className="text-2xl font-black uppercase tracking-tight leading-none text-white">
                      {category.title}
                    </h3>
                    <a
                      href={category.link || "#"}
                      className="w-12 h-12 bg-white text-neutral-900 rounded-xl flex items-center justify-center"
                    >
                      <ArrowUpRight size={22} strokeWidth={2.5} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}