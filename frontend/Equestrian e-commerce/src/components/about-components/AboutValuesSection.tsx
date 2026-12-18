import { useSiteConfig } from "../../context/SiteConfigContext";

/**
 * Intro values section featuring two overlapping white cards on the left
 * over a vertical equestrian lifestyle image on the right.
 */
export default function AboutValuesSection() {
  const { settings } = useSiteConfig();

  return (
    <section className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
          {/* Left column: Two overlapping white value cards */}
          <div className="lg:col-start-1 lg:col-end-7 lg:row-start-1 z-10 flex flex-col gap-5">
            {settings.aboutValues.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl p-7 sm:p-9 min-h-[175px] sm:min-h-[195px] flex flex-col justify-center border border-neutral-200/60 shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <h3 className="text-neutral-900 font-rubik font-extrabold text-lg sm:text-xl tracking-wide uppercase mb-2">
                  {card.title}
                </h3>
                <p className="text-neutral-600 font-open-sans text-sm sm:text-base font-normal leading-relaxed max-w-lg">
                  {card.description}
                </p>
              </div>
            ))}
          </div>

          {/* Right column: Vertical rounded equestrian photograph */}
          <div className="lg:col-start-5 lg:col-end-13 lg:row-start-1 h-[360px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden shadow-md">
            <img
              src={settings.aboutValuesImage}
              alt="Rider and horse training in mountain arena"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
