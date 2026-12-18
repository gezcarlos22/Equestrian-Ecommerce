import { Truck, Headphones, RotateCcw, ShieldCheck } from "lucide-react";
import { useSiteConfig, type ServiceItemConfig } from "../../context/SiteConfigContext";

function renderServiceIcon(iconKey: ServiceItemConfig["iconKey"]) {
  switch (iconKey) {
    case "truck":
      return <Truck size={36} strokeWidth={2.5} color="#4f6ef2" />;
    case "headphones":
      return <Headphones size={36} strokeWidth={2.5} color="#4f6ef2" />;
    case "rotate":
      return <RotateCcw size={36} strokeWidth={2.5} color="#4f6ef2" />;
    case "shield":
      return <ShieldCheck size={36} strokeWidth={2.5} color="#4f6ef2" />;
  }
}

export default function FeatureCards() {
  const { settings } = useSiteConfig();

  return (
    <div className="w-full py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {settings.services.map((feature) => (
          <div
            key={feature.id}
            className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-neutral-200/60 shadow-sm hover:shadow-md transition-shadow duration-300"
          >
            <div className="flex items-center justify-center">
              {renderServiceIcon(feature.iconKey)}
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-neutral-900 font-rubik font-bold text-md tracking-wider uppercase">
                {feature.title}
              </h3>
              <p className="text-neutral-500 text-xs font-medium leading-relaxed">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
