import { useState } from "react";

interface ProductGalleryProps {
  name?: string;
  images?: string[];
}

const defaultImages = ["/prod-img.jpg", "/prod-png.png", "/baner-sub.jpg"];

const ProductGallery = ({
  name = "Product",
  images = defaultImages,
}: ProductGalleryProps) => {
  const [activeImage, setActiveImage] = useState<string>(images[0] ?? defaultImages[0]);

  const galleryImages = images.length > 0 ? images : defaultImages;

  return (
    <div className="w-full lg:w-2/3">
      <div className="rounded-3xl shadow-sm">
        <div className="w-full aspect-square rounded-3xl bg-gradient-to-b from-background to-gray-300 flex items-center justify-center overflow-hidden relative">
          <img
            src={activeImage}
            alt={name}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 sm:gap-3 z-10">
            {galleryImages.map((imgUrl, index) => {
              const isSelected = activeImage === imgUrl;
              return (
                <button
                  key={`${imgUrl}-${index}`}
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden bg-white/80 backdrop-blur-xs transition-all duration-200 hover:scale-105 shadow-md ${
                    isSelected
                      ? "border-blue border-2 ring-2 ring-neutral-900/20 scale-102"
                      : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                  aria-label={`Ver imagen ${index + 1}`}
                >
                  <img
                    src={imgUrl}
                    alt={`${name} miniatura ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductGallery;