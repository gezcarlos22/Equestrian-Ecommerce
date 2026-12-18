import { useState } from "react";
import { Info, Ruler, User } from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";

type GuideTab = "rider" | "saddle";

/**
 * Interactive Rider & Saddle Size and Measurement Guide connected to SiteConfigContext.
 */
export default function SizeGuideSection() {
  const { settings } = useSiteConfig();
  const { sizeGuide } = settings;
  const [activeTab, setActiveTab] = useState<GuideTab>("rider");

  const activeItems =
    activeTab === "rider" ? sizeGuide.riderItems : sizeGuide.saddleItems;

  return (
    <section id="size-guide" className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* Header & Tab Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-black text-neutral-900 uppercase tracking-tight font-rubik">
              {sizeGuide.title}
            </h2>
            <p className="text-sm sm:text-base font-open-sans text-neutral-600 mt-2 leading-relaxed">
              {sizeGuide.subtitle}
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-neutral-200/80 shadow-xs self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab("rider")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "rider"
                  ? "bg-[#4A69E2] text-white shadow-sm"
                  : "text-[#232321] hover:bg-neutral-100"
              }`}
            >
              <User size={15} />
              <span>Rider Apparel &amp; Gear</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("saddle")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "saddle"
                  ? "bg-[#4A69E2] text-white shadow-sm"
                  : "text-[#232321] hover:bg-neutral-100"
              }`}
            >
              <Ruler size={15} />
              <span>Horse Saddles</span>
            </button>
          </div>
        </div>

        {/* 4 Measurement Instruction Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeItems.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-neutral-200/60 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold font-rubik text-[#232321] uppercase tracking-wide">
                    {item.title}
                  </h3>
                  <span className="px-3 py-1 rounded-xl bg-[#4A69E2]/10 text-[#4A69E2] font-rubik font-bold text-[11px] uppercase tracking-wider shrink-0">
                    {item.badge}
                  </span>
                </div>

                <p className="text-sm font-open-sans text-neutral-600 leading-relaxed">
                  {item.howToMeasure}
                </p>
              </div>

              <div className="bg-neutral-50 border border-neutral-200/70 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs font-open-sans text-neutral-700">
                <Info size={16} className="text-[#4A69E2] shrink-0 mt-0.5" />
                <span>
                  <strong className="font-rubik text-[#232321]">Fit Tip: </strong>
                  {item.fitTip}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Responsive Reference Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/60 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h3 className="text-xl font-extrabold font-rubik text-[#232321] uppercase">
              {activeTab === "rider"
                ? "Rider Apparel & Boot Conversion Chart"
                : "Saddle Seat, Gullet & Flap Reference Chart"}
            </h3>
            <span className="text-xs font-open-sans text-neutral-500">
              All measurements are standard equestrian sizing references
            </span>
          </div>

          <div className="overflow-x-auto">
            {activeTab === "rider" ? (
              <table className="w-full text-left border-collapse min-w-[580px]">
                <thead>
                  <tr className="border-b-2 border-neutral-200 text-xs font-rubik font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 pr-4">Size</th>
                    <th className="py-3 px-4">Head (Helmet)</th>
                    <th className="py-3 px-4">Chest (Jackets)</th>
                    <th className="py-3 px-4">Waist (Breeches)</th>
                    <th className="py-3 pl-4">Boots (EU / US)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm font-open-sans text-[#232321]">
                  {sizeGuide.riderChart.map((row) => (
                    <tr key={row.size} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3.5 pr-4 font-rubik font-extrabold text-[#4A69E2]">
                        {row.size}
                      </td>
                      <td className="py-3.5 px-4">{row.headCm}</td>
                      <td className="py-3.5 px-4">{row.chestCm}</td>
                      <td className="py-3.5 px-4">{row.waistCm}</td>
                      <td className="py-3.5 pl-4 font-medium">{row.bootEuUs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b-2 border-neutral-200 text-xs font-rubik font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 pr-4">Seat Size</th>
                    <th className="py-3 px-4">Rider Pant Size</th>
                    <th className="py-3 px-4">Tree / Gullet Width</th>
                    <th className="py-3 pl-4">Flap Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm font-open-sans text-[#232321]">
                  {sizeGuide.saddleChart.map((row) => (
                    <tr
                      key={row.seatInches}
                      className="hover:bg-neutral-50/80 transition-colors"
                    >
                      <td className="py-3.5 pr-4 font-rubik font-extrabold text-[#4A69E2]">
                        {row.seatInches}
                      </td>
                      <td className="py-3.5 px-4">{row.riderPantSize}</td>
                      <td className="py-3.5 px-4">{row.gulletWidth}</td>
                      <td className="py-3.5 pl-4 font-medium">{row.flapLength}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
