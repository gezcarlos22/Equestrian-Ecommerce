import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  // Si solo hay una página, no renderizamos la barra de paginación
  if (totalPages <= 1) return null;

  // Lógica para generar los números a mostrar (ej: 1 2 3 4 ... 10)
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 4; // Páginas iniciales consecutivas

    for (let i = 1; i <= totalPages; i++) {
      if (i <= maxVisiblePages || i === totalPages) {
        pages.push(
          <button
            key={i}
            onClick={() => onPageChange(i)}
            className={`w-10 h-10 rounded-xl font-bold text-sm transition-colors border ${
              currentPage === i
                ? "bg-[#222222] text-white border-[#222222]"
                : "bg-transparent text-neutral-800 border-neutral-400 hover:bg-neutral-200"
            }`}
          >
            {i}
          </button>
        );
      } else if (i === maxVisiblePages + 1) {
        // Añadimos los tres puntos suspensivos antes de la última página
        pages.push(
          <span key="ellipsis" className="px-1 text-neutral-600 font-bold self-end pb-2">
            ...
          </span>
        );
      }
    }
    return pages;
  };

  return (
    <div className="w-full flex justify-center items-center gap-2 mt-10 font-sans select-none">
      {/* Botón PREVIOUS */}
      <button
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        className={`flex items-center gap-1 px-4 h-10 rounded-xl font-bold text-xs uppercase border tracking-wider transition-colors ${
          currentPage === 1
            ? "opacity-40 cursor-not-allowed border-neutral-300 text-neutral-400"
            : "bg-transparent text-neutral-800 border-neutral-400 hover:bg-neutral-200"
        }`}
      >
        <ChevronLeft size={16} strokeWidth={2.5} />
        Previous
      </button>

      {/* Números Dinámicos */}
      <div className="flex items-center gap-2">{renderPageNumbers()}</div>

      {/* Botón NEXT */}
      <button
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        className={`flex items-center gap-1 px-4 h-10 rounded-xl font-bold text-xs uppercase border tracking-wider transition-colors ${
          currentPage === totalPages
            ? "opacity-40 cursor-not-allowed border-neutral-300 text-neutral-400"
            : "bg-transparent text-neutral-800 border-neutral-400 hover:bg-neutral-200"
        }`}
      >
        Next
        <ChevronRight size={16} strokeWidth={2.5} />
      </button>
    </div>
  );
}