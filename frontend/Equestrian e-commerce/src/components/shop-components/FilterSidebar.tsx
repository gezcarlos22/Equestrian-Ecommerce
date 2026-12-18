import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export interface FilterState {
  refineBy: string;
  categories: string[];
  products: string[];
  gender: string[];
  size: string;
  color: string;
  minPrice: number;
  maxPrice: number;
}

interface FilterSidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

export default function FilterSidebar({ filters, setFilters }: FilterSidebarProps) {
  
  // 1. Estado para controlar qué secciones están abiertas (true = abiertas, false = colapsadas)
  const [openSections, setOpenSections] = useState({
    refineBy: true,
    categories: true,
    products: true,
    gender: true,
    size: true,
    color: true,
    price: true,
  });

  // Función interna para alternar el colapso de las secciones
  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleRefineChange = (val: string) => setFilters(prev => ({ ...prev, refineBy: val }));
  const handleSizeChange = (val: string) => setFilters(prev => ({ ...prev, size: prev.size === val ? "" : val }));
  const handleColorChange = (val: string) => setFilters(prev => ({ ...prev, color: prev.color === val ? "" : val }));

  const handleCheckboxChange = (section: 'categories' | 'products' | 'gender', value: string) => {
    setFilters(prev => {
      const activeList = prev[section];
      const updatedList = activeList.includes(value)
        ? activeList.filter(item => item !== value)
        : [...activeList, value];
      return { ...prev, [section]: updatedList };
    });
  };

  return (
    <aside className="w-full md:w-[260px] lg:w-[280px] shrink-0 bg-[#222222] text-white rounded-3xl p-5 font-sans flex flex-col gap-6 shadow-md">
      <div className="text-center pb-2 border-b border-neutral-700">
        <h2 className="text-xl font-black uppercase tracking-wider">Filters</h2>
      </div>

      {/* REFINE BY */}
      <div className="flex flex-col gap-3">
        <div 
          onClick={() => toggleSection("refineBy")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 cursor-pointer select-none"
        >
          <span>Refine By</span>
          {openSections.refineBy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`flex flex-wrap gap-2 text-[10px] font-bold uppercase transition-all duration-300 overflow-hidden ${openSections.refineBy ? "max-h-40 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {["All", "New", "Trending", "Sale"].map((type) => {
            const isActive = filters.refineBy === type;
            return (
              <button
                key={type}
                onClick={() => handleRefineChange(type)}
                className={`px-3 py-1.5 rounded-md transition-colors border ${
                  isActive 
                    ? "bg-[#4f6ef2] text-white border-[#4f6ef2]" 
                    : "bg-[#333] text-white border-neutral-700 hover:bg-neutral-800"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* CATEGORIES */}
      <div className="flex flex-col gap-2">
        <div 
          onClick={() => toggleSection("categories")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 mb-1 cursor-pointer select-none"
        >
          <span>Categories</span>
          {openSections.categories ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`flex flex-col gap-2 transition-all duration-300 overflow-hidden ${openSections.categories ? "max-h-48 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {["Horse Equipment", "Rider Gear", "Horse Care", "Riding Apparel"].map((item) => (
            <label key={item} className="flex items-center gap-3 text-sm font-medium text-neutral-300 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={filters.categories.includes(item)}
                onChange={() => handleCheckboxChange('categories', item)}
                className="w-4 h-4 rounded border-neutral-600 bg-neutral-800 text-[#4f6ef2] focus:ring-0 accent-[#4f6ef2]" 
              />
              {item}
            </label>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      <div className="flex flex-col gap-2">
        <div 
          onClick={() => toggleSection("products")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 mb-1 cursor-pointer select-none"
        >
          <span>Products</span>
          {openSections.products ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`flex flex-col gap-2 transition-all duration-300 overflow-hidden ${openSections.products ? "max-h-48 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {["Helmets", "Footwear", "Gloves", "Accessories"].map((item) => (
            <label key={item} className="flex items-center gap-3 text-sm font-medium text-neutral-300 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={filters.products.includes(item)}
                onChange={() => handleCheckboxChange('products', item)}
                className="w-4 h-4 rounded border-neutral-600 bg-neutral-800 text-[#4f6ef2] focus:ring-0 accent-[#4f6ef2]" 
              />
              {item}
            </label>
          ))}
        </div>
      </div>

      {/* GENDER */}
      <div className="flex flex-col gap-2">
        <div 
          onClick={() => toggleSection("gender")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 mb-1 cursor-pointer select-none"
        >
          <span>Gender</span>
          {openSections.gender ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`flex flex-col gap-2 transition-all duration-300 overflow-hidden ${openSections.gender ? "max-h-32 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {["Men", "Women"].map((item) => (
            <label key={item} className="flex items-center gap-3 text-sm font-medium text-neutral-300 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={filters.gender.includes(item)}
                onChange={() => handleCheckboxChange('gender', item)}
                className="w-4 h-4 rounded border-neutral-600 bg-neutral-800 text-[#4f6ef2] focus:ring-0 accent-[#4f6ef2]" 
              />
              {item}
            </label>
          ))}
        </div>
      </div>

      {/* SIZE */}
      <div className="flex flex-col gap-3">
        <div 
          onClick={() => toggleSection("size")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 cursor-pointer select-none"
        >
          <span>Size</span>
          {openSections.size ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`flex gap-2 transition-all duration-300 overflow-hidden ${openSections.size ? "max-h-16 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {["XS", "S", "M", "L", "XL"].map((size) => {
            const isActive = filters.size === size;
            return (
              <button 
                key={size} 
                onClick={() => handleSizeChange(size)}
                className={`w-9 h-9 rounded-lg font-bold text-xs flex items-center justify-center transition-colors ${
                  isActive ? 'bg-[#4f6ef2] text-white' : 'bg-white text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* COLOR */}
      <div className="flex flex-col gap-3">
        <div 
          onClick={() => toggleSection("color")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 cursor-pointer select-none"
        >
          <span>Color</span>
          {openSections.color ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        <div className={`grid grid-cols-5 gap-2 transition-all duration-300 overflow-hidden ${openSections.color ? "max-h-24 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          {[
            "#4f6ef2", "#fbbf24", "#1e293b", "#14532d", "#374151",
            "#f97316", "#cbd5e1", "#64748b", "#78350f", "#ca8a04"
          ].map((colorHex) => {
            const isActive = filters.color === colorHex;
            return (
              <button 
                key={colorHex} 
                style={{ backgroundColor: colorHex }}
                onClick={() => handleColorChange(colorHex)}
                className={`w-8 h-8 rounded-lg transition-all ${
                  isActive ? 'ring-2 ring-offset-2 ring-offset-[#222] ring-white scale-110' : 'hover:scale-105'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* PRICE */}
      <div className="flex flex-col gap-3">
        <div 
          onClick={() => toggleSection("price")} 
          className="flex justify-between items-center text-xs font-black tracking-widest uppercase text-neutral-300 cursor-pointer select-none"
        >
          <span>Price</span>
          {openSections.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
        
        <div className={`flex flex-col gap-3 transition-all duration-300 overflow-hidden ${openSections.price ? "max-h-36 opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center bg-transparent border border-neutral-600 rounded-md px-2 py-1 text-center text-xs font-medium text-neutral-300">
              <span className="mr-1">$</span>
              <input 
                type="number" 
                value={filters.minPrice}
                min={0}
                max={filters.maxPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, minPrice: Math.min(Number(e.target.value), prev.maxPrice) }))}
                className="w-full bg-transparent border-none p-0 text-center focus:ring-0 text-white focus:outline-hidden"
              />
            </div>
            <div className="flex-1 flex items-center bg-transparent border border-neutral-600 rounded-md px-2 py-1 text-center text-xs font-medium text-neutral-300">
              <span className="mr-1">$</span>
              <input 
                type="number" 
                value={filters.maxPrice}
                min={filters.minPrice}
                max={1000}
                onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: Math.max(Number(e.target.value), prev.minPrice) }))}
                className="w-full bg-transparent border-none p-0 text-center focus:ring-0 text-white focus:outline-hidden"
              />
            </div>
          </div>

          <div className="relative mt-2">
            <input 
              type="range" 
              min="0" 
              max="1000" 
              value={filters.maxPrice} 
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: Math.max(Number(e.target.value), prev.minPrice) }))}
              className="w-full accent-[#4f6ef2] bg-neutral-700 h-1 rounded-lg cursor-pointer" 
            />
            <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
              <span>Min: ${filters.minPrice}</span>
              <span>Max: ${filters.maxPrice}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}