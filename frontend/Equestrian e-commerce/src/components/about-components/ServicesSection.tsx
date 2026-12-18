import { Truck, Headphones, RotateCcw, ShieldCheck } from "lucide-react";
import { useSiteConfig, type ServiceItemConfig } from "../../context/SiteConfigContext";

function renderServiceIcon(iconKey: ServiceItemConfig["iconKey"]) {
  switch (iconKey) {
    case "truck":
      return <Truck size={36} strokeWidth={2.2} className="text-[#4A69E2]" />;
    case "headphones":
      return <Headphones size={36} strokeWidth={2.2} className="text-[#4A69E2]" />;
    case "rotate":
      return <RotateCcw size={36} strokeWidth={2.2} className="text-[#4A69E2]" />;
    case "shield":
      return <ShieldCheck size={36} strokeWidth={2.2} className="text-[#4A69E2]" />;
  }
}

/**
 * Services section with a vertical image on the left and overlapping
 * horizontal service highlight cards on the right.
 */
export default function ServicesSection() {
  const { settings } = useSiteConfig();

  return (
    <section className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-8 sm:gap-10">
        <h2 className="text-4xl md:text-5xl font-black text-neutral-900 uppercase tracking-tight font-rubik">
          {settings.servicesTitle}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
          {/* Left column: Vertical rounded image */}
          <div className="lg:col-start-1 lg:col-end-9 lg:row-start-1 h-[360px] sm:h-[460px] lg:h-[540px] rounded-2xl overflow-hidden shadow-md">
            <img
              src={settings.servicesImage}
              alt="Equestrian equipment and rider services"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Right column: 4 stacked white cards overlapping the image edge */}
          <div className="lg:col-start-6 lg:col-end-13 lg:row-start-1 z-10 flex flex-col gap-4">
            {settings.services.map((service) => (
              <div
                key={service.id}
                className="flex items-center gap-4 sm:gap-5 bg-white px-6 py-5 rounded-2xl border border-neutral-200/60 shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="w-12 h-12 shrink-0 flex items-center justify-center">
                  {renderServiceIcon(service.iconKey)}
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-neutral-900 font-rubik font-extrabold text-sm sm:text-base tracking-wider uppercase">
                    {service.title}
                  </h3>
                  <p className="text-neutral-500 font-open-sans text-xs sm:text-sm font-medium leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
