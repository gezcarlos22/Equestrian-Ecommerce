import type { ProductSizeOption } from "../../data/products";

interface SizeSelectorProps {
  sizes: ProductSizeOption[];
  selectedSize: string;
  onSelectSize: (sizeLabel: string) => void;
}

const SizeSelector = ({
  sizes,
  selectedSize,
  onSelectSize,
}: SizeSelectorProps) => {
  const handleSizeChartClick = () => {
    alert("Standard Equestrian Sizing: XS (52-54cm), S (55-56cm), M (57-58cm), L (59-60cm), XL (61-62cm)");
  };

  return (
    <div className="w-full font-sans">
      <div className="flex items-center justify-between mb-3">
        <span className="text-lg font-bold tracking-wider text-neutral-800 uppercase">
          Size
        </span>
        <button
          type="button"
          onClick={handleSizeChartClick}
          className="text-sm font-bold text-neutral-800 underline uppercase tracking-wider hover:text-neutral-600 transition-colors cursor-pointer"
        >
          Size Chart
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {sizes.map((size) => {
          const isSelected = selectedSize === size.label;
          const isDisabled = size.stock <= 0;

          return (
            <button
              key={size.label}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectSize(size.label)}
              className={`
                w-12 h-12 rounded-xl font-bold text-sm transition-all duration-150
                flex items-center justify-center
                ${
                  isDisabled
                    ? "bg-neutral-300 text-neutral-500 cursor-not-allowed opacity-70"
                    : isSelected
                    ? "bg-[#4f6ef2] text-white shadow-sm cursor-pointer"
                    : "bg-white text-neutral-800 border border-neutral-100 hover:border-neutral-300 shadow-xs cursor-pointer"
                }
              `}
            >
              {size.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SizeSelector;
