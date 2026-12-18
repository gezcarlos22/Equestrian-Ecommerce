import type { ProductColorOption } from "../../data/products";

interface ColorSelectorProps {
  colors: ProductColorOption[];
  selectedColor: string;
  onSelectColor: (colorName: string) => void;
}

const ColorSelector = ({
  colors,
  selectedColor,
  onSelectColor,
}: ColorSelectorProps) => {
  return (
    <div className="flex flex-col gap-2 mb-4">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-wider text-neutral-800 uppercase">
          Color
        </span>
        <span className="text-xs font-medium text-neutral-600">{selectedColor}</span>
      </div>

      <div className="flex items-center gap-4">
        {colors.map((color) => {
          const isSelected = selectedColor === color.name;

          return (
            <button
              key={color.id}
              type="button"
              onClick={() => onSelectColor(color.name)}
              aria-label={`Select color ${color.name}`}
              className={`
                relative flex items-center justify-center 
                w-10 h-10 rounded-full transition-all duration-200 cursor-pointer
                ${isSelected ? "ring-2 ring-neutral-900" : "hover:scale-105"}
              `}
            >
              <span
                className="w-8 h-8 rounded-full border border-gray-200"
                style={{ backgroundColor: color.hex }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ColorSelector;
