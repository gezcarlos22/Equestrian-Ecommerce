import { useState } from "react";
import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import { useSiteConfig, type SiteSettings } from "../../context/SiteConfigContext";
import { useAdminApi } from "../../hooks/useAdminApi";

type SettingsTab = "hero" | "about" | "services" | "size-guide" | "contact";

export default function AdminSettings() {
  const { settings, resetSettings } = useSiteConfig();
  const { apiSaveConfig } = useAdminApi();

  const [activeTab, setActiveTab] = useState<SettingsTab>("hero");
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await apiSaveConfig(
      draft,
      {
        home_hero_slides:  draft.homeHeroSlides,
        about_hero_slides: draft.aboutHeroSlides,
        about_values: { image: draft.aboutValuesImage, cards: draft.aboutValues },
        services: { title: draft.servicesTitle, image: draft.servicesImage, items: draft.services },
        size_guide: draft.sizeGuide,
        contact: {
          title:    draft.contactTitle,
          headline: draft.contactHeadline,
          phone:    draft.contactPhone,
          email:    draft.contactEmail,
          address:  draft.contactAddress,
        },
      }
    );
    setSaving(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleReset = () => {
    const restored = resetSettings();
    setDraft(restored);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-sm font-open-sans text-[#232321] bg-white focus:outline-none focus:border-black";

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: "hero",       label: "Home Hero" },
    { id: "about",      label: "About & Values" },
    { id: "services",   label: "Services" },
    { id: "size-guide", label: "Size Guide" },
    { id: "contact",    label: "Contact" },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Site Settings
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Settings — Live storefront content editor
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-neutral-200/80 shadow-xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#4A69E2] text-white"
                  : "text-[#232321] hover:bg-neutral-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {savedNotice && (
        <div className="px-4 py-3 rounded-2xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 size={18} />
          <span>Settings saved! All changes are live on the customer storefront.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-neutral-200/60 flex flex-col gap-6"
      >
        {/* HOME HERO */}
        {activeTab === "hero" && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Home Hero Slides
            </h2>
            {draft.homeHeroSlides.map((slide, index) => (
              <div key={slide.id} className="border border-neutral-200 rounded-2xl p-5 space-y-4">
                <span className="inline-block px-3 py-1 rounded-xl bg-[#4A69E2]/10 text-[#4A69E2] text-xs font-rubik font-bold uppercase">
                  Slide {index + 1}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Subtitle</label>
                    <input type="text" value={slide.subtitle} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, homeHeroSlides: p.homeHeroSlides.map((s, i) => i === index ? { ...s, subtitle: e.target.value } : s) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Main Title</label>
                    <input type="text" value={slide.title} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, homeHeroSlides: p.homeHeroSlides.map((s, i) => i === index ? { ...s, title: e.target.value } : s) }))} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Description</label>
                  <textarea rows={2} value={slide.description} className={`${inputClass} resize-none`}
                    onChange={(e) => setDraft((p) => ({ ...p, homeHeroSlides: p.homeHeroSlides.map((s, i) => i === index ? { ...s, description: e.target.value } : s) }))} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Button Text</label>
                    <input type="text" value={slide.buttonText} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, homeHeroSlides: p.homeHeroSlides.map((s, i) => i === index ? { ...s, buttonText: e.target.value } : s) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Image Path</label>
                    <input type="text" value={slide.image} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, homeHeroSlides: p.homeHeroSlides.map((s, i) => i === index ? { ...s, image: e.target.value } : s) }))} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ABOUT & VALUES */}
        {activeTab === "about" && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">About Hero &amp; Value Cards</h2>
            {draft.aboutHeroSlides[0] && (
              <div className="border border-neutral-200 rounded-2xl p-5 space-y-4">
                <span className="inline-block px-3 py-1 rounded-xl bg-[#4A69E2]/10 text-[#4A69E2] text-xs font-rubik font-bold uppercase">About Primary Hero Slide</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Subtitle</label>
                    <input type="text" value={draft.aboutHeroSlides[0].subtitle} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, aboutHeroSlides: p.aboutHeroSlides.map((s, i) => i === 0 ? { ...s, subtitle: e.target.value } : s) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Title</label>
                    <input type="text" value={draft.aboutHeroSlides[0].title} className={inputClass}
                      onChange={(e) => setDraft((p) => ({ ...p, aboutHeroSlides: p.aboutHeroSlides.map((s, i) => i === 0 ? { ...s, title: e.target.value } : s) }))} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Description</label>
                  <textarea rows={2} value={draft.aboutHeroSlides[0].description} className={`${inputClass} resize-none`}
                    onChange={(e) => setDraft((p) => ({ ...p, aboutHeroSlides: p.aboutHeroSlides.map((s, i) => i === 0 ? { ...s, description: e.target.value } : s) }))} />
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.aboutValues.map((card, idx) => (
                <div key={card.id} className="border border-neutral-200 rounded-2xl p-5 space-y-3">
                  <span className="text-xs font-rubik font-bold uppercase text-[#4A69E2]">Value Card {idx + 1}</span>
                  <input type="text" value={card.title} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, aboutValues: p.aboutValues.map((c, i) => i === idx ? { ...c, title: e.target.value } : c) }))} />
                  <textarea rows={3} value={card.description} className={`${inputClass} resize-none`}
                    onChange={(e) => setDraft((p) => ({ ...p, aboutValues: p.aboutValues.map((c, i) => i === idx ? { ...c, description: e.target.value } : c) }))} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES */}
        {activeTab === "services" && (
          <div className="flex flex-col gap-5">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">Services &amp; Store Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Section Title</label>
                <input type="text" value={draft.servicesTitle} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, servicesTitle: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Section Image Path</label>
                <input type="text" value={draft.servicesImage} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, servicesImage: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.services.map((service, idx) => (
                <div key={service.id} className="border border-neutral-200 rounded-2xl p-4 space-y-3">
                  <span className="text-xs font-rubik font-bold uppercase text-[#4A69E2]">Service Card {idx + 1}</span>
                  <input type="text" value={service.title} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, services: p.services.map((s, i) => i === idx ? { ...s, title: e.target.value } : s) }))} />
                  <input type="text" value={service.description} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, services: p.services.map((s, i) => i === idx ? { ...s, description: e.target.value } : s) }))} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SIZE GUIDE */}
        {activeTab === "size-guide" && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">About Size &amp; Measurement Guide</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Guide Heading</label>
                <input type="text" value={draft.sizeGuide.title} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, title: e.target.value } }))} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Guide Subtitle</label>
                <input type="text" value={draft.sizeGuide.subtitle} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, subtitle: e.target.value } }))} />
              </div>
            </div>

            <h3 className="text-sm font-rubik font-bold uppercase text-[#4A69E2]">Rider Apparel &amp; Gear Measurements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.sizeGuide.riderItems.map((item, idx) => (
                <div key={item.id} className="border border-neutral-200 rounded-2xl p-4 space-y-2.5">
                  <input type="text" value={item.title} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, riderItems: p.sizeGuide.riderItems.map((it, i) => i === idx ? { ...it, title: e.target.value } : it) } }))} />
                  <textarea rows={2} value={item.howToMeasure} className={`${inputClass} resize-none`}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, riderItems: p.sizeGuide.riderItems.map((it, i) => i === idx ? { ...it, howToMeasure: e.target.value } : it) } }))} />
                  <input type="text" value={item.fitTip} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, riderItems: p.sizeGuide.riderItems.map((it, i) => i === idx ? { ...it, fitTip: e.target.value } : it) } }))} />
                </div>
              ))}
            </div>

            <h3 className="text-sm font-rubik font-bold uppercase text-[#4A69E2]">Horse Saddle Fitting Measurements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.sizeGuide.saddleItems.map((item, idx) => (
                <div key={item.id} className="border border-neutral-200 rounded-2xl p-4 space-y-2.5">
                  <input type="text" value={item.title} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, saddleItems: p.sizeGuide.saddleItems.map((it, i) => i === idx ? { ...it, title: e.target.value } : it) } }))} />
                  <textarea rows={2} value={item.howToMeasure} className={`${inputClass} resize-none`}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, saddleItems: p.sizeGuide.saddleItems.map((it, i) => i === idx ? { ...it, howToMeasure: e.target.value } : it) } }))} />
                  <input type="text" value={item.fitTip} className={inputClass}
                    onChange={(e) => setDraft((p) => ({ ...p, sizeGuide: { ...p.sizeGuide, saddleItems: p.sizeGuide.saddleItems.map((it, i) => i === idx ? { ...it, fitTip: e.target.value } : it) } }))} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT */}
        {activeTab === "contact" && (
          <div className="flex flex-col gap-4 max-w-2xl">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">About Contact Banner</h2>
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Section Title</label>
              <input type="text" value={draft.contactTitle} className={inputClass}
                onChange={(e) => setDraft((p) => ({ ...p, contactTitle: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Banner Headline</label>
              <input type="text" value={draft.contactHeadline} className={inputClass}
                onChange={(e) => setDraft((p) => ({ ...p, contactHeadline: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Phone</label>
                <input type="text" value={draft.contactPhone} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, contactPhone: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Email</label>
                <input type="email" value={draft.contactEmail} className={inputClass}
                  onChange={(e) => setDraft((p) => ({ ...p, contactEmail: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">Address</label>
              <input type="text" value={draft.contactAddress} className={inputClass}
                onChange={(e) => setDraft((p) => ({ ...p, contactAddress: e.target.value }))} />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-neutral-300 hover:bg-neutral-100 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider text-[#232321] cursor-pointer">
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#232321] hover:bg-black disabled:opacity-60 text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer">
            <Save size={15} />
            <span>{saving ? "Saving…" : "Save & Publish Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
