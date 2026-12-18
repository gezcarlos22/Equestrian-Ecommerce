import { useSiteConfig } from "../../context/SiteConfigContext";

export default function BanerShop() {
  const { banners } = useSiteConfig();
  const shopBanner = banners.find((b) => b.placement === "shop-banner" && b.active);

  if (!shopBanner) return null;

  return (
    <div className="relative w-full h-80 md:h-[365px] rounded-[48px] overflow-hidden shadow-lg my-6">
      <img
        src={shopBanner.image}
        alt={shopBanner.title}
        className="w-full h-full object-cover object-center"
      />

      <div className="absolute inset-0 bg-black/25" />

      <div className="absolute inset-0 flex items-center px-8 md:px-[64px] z-10">
        <div className="w-full max-w-xl">
          <span className="block text-white/90 text-lg md:text-xl font-normal mb-1 md:mb-2">
            {shopBanner.subtitle}
          </span>

          <h2 className="text-4xl md:text-6xl font-rubik font-bold text-white mb-3 md:mb-4 tracking-tight">
            {shopBanner.title}
          </h2>

          <p className="text-white/80 text-sm md:text-base font-normal leading-relaxed max-w-md">
            {shopBanner.description}
          </p>
        </div>
      </div>
    </div>
  );
}
