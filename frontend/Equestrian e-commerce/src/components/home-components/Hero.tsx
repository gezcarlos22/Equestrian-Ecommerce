import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlide {
  id: number;
  subtitle: string;
  title: React.ReactNode;
  description: string;
  buttonText: string;
  image: string;
  buttonClassName?: string;
}

interface HeroProps {
  slides?: HeroSlide[];
  onActionClick?: (slideId: number) => void;
}

const defaultSlides: HeroSlide[] = [
  {
    id: 1,
    subtitle: "Professional Equipment",
    title: (
      <>
        Premium <br /> Gear
      </>
    ),
    description: "Discover unmatched quality in professional riding apparel, horse equipment, and safety gear.",
    buttonText: "See Store",
    image: "/hero.jpg",
    buttonClassName: "bg-[#4f6ef2] hover:bg-[#3b59d4]"
  },
  {
    id: 2,
    subtitle: "Limited time only",
    title: <>Get 30% off</>,
    description: "Footwear made with your comfort in mind so you can put all of your focus into your next session.",
    buttonText: "Shop Sale",
    image: "/banerShop.jpg",
    buttonClassName: "bg-[#ff4444] hover:bg-[#e63939]"
  },
  {
    id: 3,
    subtitle: "New Arrivals",
    title: (
      <>
        The Winter <br /> Collection
      </>
    ),
    description: "Explore performance thermal blankets and weather-resistant jackets designed for tough sessions.",
    buttonText: "Explore New Drops",
    image: "/categ4.jpg",
    buttonClassName: "bg-[#2ecc71] hover:bg-[#27ae60]"
  }
];

export default function Hero({ slides = defaultSlides, onActionClick }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  return (
    /* Contenedor del Hero con espacio superior, inferior y bordes redondeados */
    <div className="relative w-full h-[55vh] sm:h-[65vh] lg:h-[75vh] bg-neutral-900 overflow-hidden font-sans rounded-3xl my-6">
      
      {/* 1. Renderizado Dinámico de Imágenes con Transición Suave */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide ? "opacity-100 z-0" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <img
            src={slide.image}
            alt={slide.subtitle}
            className="w-full h-full object-cover object-center"
          />
          {/* Capa de contraste optimizada de transparente a negro hacia la izquierda y abajo */}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/40 to-black/10 lg:bg-gradient-to-r lg:from-black/75 lg:via-black/30 lg:to-transparent" />
        </div>
      ))}

      {/* 2. Contenedor de Información (Respeta el espacio del Navbar mediante pt-24) */}
      <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center z-10 pt-16 sm:pt-20">
        <div className="w-full max-w-xs sm:max-w-md lg:max-w-xl flex flex-col gap-2 md:gap-4 items-start">
          <div key={currentSlide} className="animate-fade-in flex flex-col gap-2 md:gap-4 items-start">
            <span className="block text-white/90 text-base sm:text-lg md:text-xl font-normal tracking-wide">
              {slides[currentSlide].subtitle}
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-white uppercase tracking-tight leading-[0.95] drop-shadow-md">
              {slides[currentSlide].title}
            </h1>
            <p className="text-white/80 text-xs sm:text-sm md:text-base font-normal leading-relaxed max-w-xs sm:max-w-md drop-shadow-xs">
              {slides[currentSlide].description}
            </p>
            <button
              onClick={() => onActionClick && onActionClick(slides[currentSlide].id)}
              className={`mt-2 text-white text-xs md:text-sm font-black uppercase tracking-wider px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${slides[currentSlide].buttonClassName}`}
            >
              {slides[currentSlide].buttonText}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Controles Flotantes de Navegación del Slider (Posicionados en la parte inferior derecha) */}
      <div className="absolute bottom-6 right-6 flex gap-3 items-center pointer-events-none z-20">
        
        {/* Flecha Izquierda */}
        <button 
          onClick={handlePrevSlide}
          className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-xs text-white cursor-pointer pointer-events-auto transition-all hover:scale-105 active:scale-95"
        >
          <ChevronLeft size={22} strokeWidth={2.5} />
        </button>

        {/* Flecha Derecha */}
        <button 
          onClick={handleNextSlide}
          className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-white/80 hover:bg-white border border-neutral-300 text-neutral-800 cursor-pointer pointer-events-auto transition-all hover:scale-105 active:scale-95 shadow-md"
        >
          <ChevronRight size={22} strokeWidth={2.5} />
        </button>
        
      </div>

      {/* 4. Indicadores de posición de Banners inferiores (Opcional, añade estética de Slider de pantalla completa) */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentSlide ? "w-8 bg-white" : "w-2 bg-white/40"
            }`}
          />
        ))}
      </div>

    </div>
  );
}
