import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Image,
  Mail,
  Plus,
  Send,
  Tag,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  useSiteConfig,
  type BannerPlacement,
  type PromoBannerConfig,
} from "../../context/SiteConfigContext";
import { useOrders } from "../../context/OrdersContext";
import { useAuth } from "../../context/AuthContext";
import { useAdminApi } from "../../hooks/useAdminApi";

type CampaignTab = "analytics" | "emails" | "banners" | "coupons";

const PRESET_BANNER_IMAGES = [
  { label: "Shop Boots", src: "/banerShop.jpg" },
  { label: "Jump Sale", src: "/promo-sale.jpg" },
  { label: "Winter Track", src: "/promo-trending.jpg" },
  { label: "Mountain Ride", src: "/categ4.jpg" },
  { label: "Barn Hero", src: "/hero.jpg" },
];

export default function AdminCampaign() {
  const {
    banners,
    moveBanner,
    coupons,
    emailCampaigns,
  } = useSiteConfig();
  const { orders } = useOrders();
  const { customers } = useAuth();
  const {
    apiAddBanner, apiUpdateBanner, apiDeleteBanner,
    apiAddCoupon, apiUpdateCoupon, apiDeleteCoupon,
    apiSendEmailCampaign,
  } = useAdminApi();

  const [activeTab, setActiveTab] = useState<CampaignTab>("analytics");

  // Email Composer State
  const [emailSegment, setEmailSegment] = useState("All Customers");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailSentNotice, setEmailSentNotice] = useState("");

  // Banner Editor State
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerPlacement, setBannerPlacement] = useState<BannerPlacement>("promo-strip");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerDesc, setBannerDesc] = useState("");
  const [bannerBtnText, setBannerBtnText] = useState("Shop Now");
  const [bannerImage, setBannerImage] = useState("/promo-sale.jpg");
  const [bannerNotice, setBannerNotice] = useState("");

  // Coupon Form State
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "fixed">("percentage");
  const [couponValue, setCouponValue] = useState("15");
  const [couponMinSubtotal, setCouponMinSubtotal] = useState("0");
  const [couponLimit, setCouponLimit] = useState("100");
  const [couponExpiry, setCouponExpiry] = useState("2026-12-31");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const sortedBanners = useMemo(
    () => [...banners].sort((a, b) => a.order - b.order),
    [banners]
  );

  const analyticsStats = useMemo(() => {
    const campaignRevenue = orders
      .filter((o) => o.status !== "Canceled")
      .reduce((sum, o) => sum + o.total, 0);
    const totalRedemptions = coupons.reduce((sum, c) => sum + c.usedCount, 0);
    const activeBannersCount = banners.filter((b) => b.active).length;

    return [
      { label: "Storefront Visits", value: "14,820", note: "+22.4% vs last 30d" },
      { label: "Conversion Rate", value: "3.84%", note: "+0.6% with active promos" },
      { label: "Campaign Revenue", value: `$${campaignRevenue.toFixed(2)}`, note: `${orders.length} orders tracked` },
      { label: "Coupon Redemptions", value: String(totalRedemptions), note: `${activeBannersCount} active banners` },
    ];
  }, [orders, coupons, banners]);

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailBody.trim()) return;

    const estimatedRecipients =
      emailSegment === "All Customers"
        ? Math.max(customers.length, 48)
        : emailSegment === "VIP Buyers"
        ? 18
        : 24;

    await apiSendEmailCampaign({
      segment: emailSegment,
      subject: emailSubject.trim(),
      body: emailBody.trim(),
      recipientsCount: estimatedRecipients,
    });

    setEmailSubject("");
    setEmailBody("");
    setEmailSentNotice(`Campaign sent to ${estimatedRecipients} subscribers (${emailSegment}).`);
    window.setTimeout(() => setEmailSentNotice(""), 3000);
  };

  const handleEditBanner = (banner: PromoBannerConfig) => {
    setEditingBannerId(banner.id);
    setBannerPlacement(banner.placement);
    setBannerSubtitle(banner.subtitle);
    setBannerTitle(banner.title);
    setBannerDesc(banner.description);
    setBannerBtnText(banner.buttonText);
    setBannerImage(banner.image);
  };

  const resetBannerForm = () => {
    setEditingBannerId(null);
    setBannerPlacement("promo-strip");
    setBannerSubtitle("");
    setBannerTitle("");
    setBannerDesc("");
    setBannerBtnText("Shop Now");
    setBannerImage("/promo-sale.jpg");
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;

    if (editingBannerId) {
      await apiUpdateBanner(editingBannerId, {
        placement: bannerPlacement,
        subtitle: bannerSubtitle.trim() || "Featured",
        title: bannerTitle.trim(),
        description: bannerDesc.trim(),
        buttonText: bannerBtnText.trim() || "Shop Now",
        image: bannerImage,
      });
      setBannerNotice("Banner updated and synced with storefront.");
    } else {
      await apiAddBanner({
        placement: bannerPlacement,
        subtitle: bannerSubtitle.trim() || "Special Offer",
        title: bannerTitle.trim(),
        description: bannerDesc.trim() || "Explore curated equestrian selections.",
        buttonText: bannerBtnText.trim() || "Explore",
        image: bannerImage,
        active: true,
        sortOrder: banners.length + 1,
      });
      setBannerNotice("New promotional banner published to storefront.");
    }

    resetBannerForm();
    window.setTimeout(() => setBannerNotice(""), 3000);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");

    const val = Number(couponValue);
    if (Number.isNaN(val) || val <= 0) {
      setCouponError("Discount value must be greater than 0.");
      return;
    }

    const res = await apiAddCoupon({
      code: couponCode,
      discountType: couponType,
      value: val,
      minSubtotal: Math.max(0, Number(couponMinSubtotal) || 0),
      usageLimit: Math.max(1, Number(couponLimit) || 100),
      expiresAt: couponExpiry,
      active: true,
    });

    if (!res.ok) {
      setCouponError(res.message ?? "Could not create coupon.");
      return;
    }

    setCouponCode("");
    setCouponSuccess("Coupon created and active in cart & checkout.");
    window.setTimeout(() => setCouponSuccess(""), 3000);
  };

  const tabs: { id: CampaignTab; label: string; icon: React.ReactNode }[] = [
    { id: "analytics", label: "Analytics", icon: <BarChart3 size={15} /> },
    { id: "emails", label: "Customer Mails", icon: <Mail size={15} /> },
    { id: "banners", label: "Banners", icon: <Image size={15} /> },
    { id: "coupons", label: "Coupons", icon: <Tag size={15} /> },
  ];

  const inputClass =
    "w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-sm font-open-sans text-[#232321] bg-white focus:outline-none focus:border-black";

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Campaign
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Campaign
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-neutral-200/80 shadow-xs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#4A69E2] text-white shadow-xs"
                    : "text-[#232321] hover:bg-neutral-100"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {analyticsStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60 flex flex-col gap-2"
              >
                <span className="text-xs font-rubik font-bold uppercase tracking-wider text-neutral-500">
                  {stat.label}
                </span>
                <span className="text-2xl font-extrabold font-rubik text-[#232321]">
                  {stat.value}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-open-sans text-[#4A69E2] font-semibold">
                  <TrendingUp size={13} />
                  {stat.note}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60">
              <h2 className="text-lg font-extrabold font-rubik text-[#232321] mb-4">
                Promotion Conversion Trend
              </h2>
              <svg viewBox="0 0 420 170" className="w-full h-48 overflow-visible">
                {[30, 70, 110, 150].map((y) => (
                  <line key={y} x1="0" y1={y} x2="420" y2={y} stroke="#e5e7eb" strokeWidth="1" />
                ))}
                <path
                  d="M 10 140 C 70 125, 130 95, 190 105 C 250 115, 310 55, 410 22"
                  fill="none"
                  stroke="#4A69E2"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 152 C 80 142, 150 125, 220 128 C 290 132, 340 90, 410 68"
                  fill="none"
                  stroke="#232321"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex justify-between text-xs font-rubik font-bold text-neutral-500 pt-2">
                <span>SEP</span>
                <span>OCT</span>
                <span>NOV</span>
                <span>DEC</span>
                <span>JAN</span>
                <span>FEB</span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4">
              <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
                Top Coupon Performance
              </h2>
              <div className="flex flex-col gap-3">
                {coupons.map((cpn) => {
                  const pct = Math.min(100, Math.round((cpn.usedCount / Math.max(1, cpn.usageLimit)) * 100));
                  return (
                    <div key={cpn.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-rubik font-bold">
                        <span className="text-[#232321]">{cpn.code}</span>
                        <span className="text-neutral-600">
                          {cpn.usedCount} / {cpn.usageLimit} used
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-neutral-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#4A69E2]"
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER MAILS */}
      {activeTab === "emails" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSendEmail}
            className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4"
          >
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Compose Customer Email
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Recipient Segment
              </label>
              <select
                value={emailSegment}
                onChange={(e) => setEmailSegment(e.target.value)}
                className={inputClass}
              >
                <option value="All Customers">All Customers</option>
                <option value="VIP Buyers">VIP Buyers</option>
                <option value="Club Subscribers">Club Subscribers (15% Off)</option>
                <option value="Pending Order Reminders">Pending Order Reminders</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Subject Line
              </label>
              <input
                type="text"
                required
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="e.g. New Spring Riding Collection + 15% Off"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Message Body
              </label>
              <textarea
                rows={5}
                required
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write your promotional announcement or rider update..."
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Live Email Preview */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 space-y-1.5">
              <span className="text-[10px] font-rubik font-bold uppercase tracking-wider text-[#4A69E2]">
                Live Email Preview
              </span>
              <p className="text-sm font-rubik font-bold text-[#232321]">
                {emailSubject || "Your subject line will appear here"}
              </p>
              <p className="text-xs font-open-sans text-neutral-600 whitespace-pre-line">
                {emailBody || "Write a message above to preview how customers will see it."}
              </p>
            </div>

            {emailSentNotice && (
              <div className="px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-xs font-medium text-green-700 flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>{emailSentNotice}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider cursor-pointer self-start"
            >
              <Send size={15} />
              <span>Send Campaign Email</span>
            </button>
          </form>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Sent Campaign Log
            </h2>
            <div className="flex flex-col gap-3">
              {emailCampaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="p-4 rounded-2xl border border-neutral-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#4A69E2]/10 text-[#4A69E2] text-[10px] font-rubik font-bold uppercase">
                      {camp.segment}
                    </span>
                    <span className="text-[11px] text-neutral-500">{camp.sentAt}</span>
                  </div>
                  <p className="text-sm font-rubik font-bold text-[#232321]">
                    {camp.subject}
                  </p>
                  <p className="text-xs font-open-sans text-neutral-600 line-clamp-2">
                    {camp.body}
                  </p>
                  <p className="text-[11px] font-medium text-neutral-500 pt-1">
                    Delivered to {camp.recipientsCount} recipients
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BANNERS */}
      {activeTab === "banners" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Banner List */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
                Storefront Banners ({sortedBanners.length})
              </h2>
              {bannerNotice && (
                <span className="text-xs font-medium text-green-600">{bannerNotice}</span>
              )}
            </div>

            <div className="flex flex-col gap-3">
              {sortedBanners.map((banner, idx) => (
                <div
                  key={banner.id}
                  className="border border-neutral-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-neutral-100"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-lg bg-neutral-100 text-[10px] font-rubik font-bold uppercase text-neutral-600">
                          {banner.placement}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-rubik font-bold uppercase ${
                            banner.active
                              ? "bg-green-100 text-green-700"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {banner.active ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold font-rubik text-[#232321] truncate mt-1">
                        {banner.title}
                      </h3>
                      <p className="text-xs font-open-sans text-neutral-500 truncate">
                        {banner.subtitle} — {banner.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveBanner(banner.id, "up")}
                      className="p-2 rounded-xl border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedBanners.length - 1}
                      onClick={() => moveBanner(banner.id, "down")}
                      className="p-2 rounded-xl border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => apiUpdateBanner(banner.id, { active: !banner.active })}
                      className="p-2 rounded-xl border border-neutral-200 hover:bg-neutral-100 text-[#4A69E2] cursor-pointer"
                      title={banner.active ? "Deactivate" : "Activate"}
                    >
                      {banner.active ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditBanner(banner)}
                      className="px-3 py-2 rounded-xl bg-[#232321] text-white text-[11px] font-rubik font-bold uppercase cursor-pointer"
                    >
                      Edit
                    </button>
                    {banner.placement === "promo-strip" && (
                      <button
                        type="button"
                        onClick={() => apiDeleteBanner(banner.id)}
                        className="p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete banner"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add / Edit Banner Form */}
          <form
            onSubmit={handleSaveBanner}
            className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4"
          >
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              {editingBannerId ? "Edit Banner" : "Add Promotional Banner"}
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Placement
              </label>
              <select
                value={bannerPlacement}
                onChange={(e) => setBannerPlacement(e.target.value as BannerPlacement)}
                className={inputClass}
              >
                <option value="promo-strip">Home Custom Promo Strip</option>
                <option value="shop-banner">Shop Top Banner</option>
                <option value="home-sale">Home Sale Carousel Banner</option>
                <option value="home-trending">Home Trending Carousel Banner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Subtitle
              </label>
              <input
                type="text"
                value={bannerSubtitle}
                onChange={(e) => setBannerSubtitle(e.target.value)}
                placeholder="Limited time only"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Headline *
              </label>
              <input
                type="text"
                required
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Summer Tack Event"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={bannerDesc}
                onChange={(e) => setBannerDesc(e.target.value)}
                placeholder="Short promotional copy..."
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Button Text
              </label>
              <input
                type="text"
                value={bannerBtnText}
                onChange={(e) => setBannerBtnText(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Banner Image
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_BANNER_IMAGES.map((img) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setBannerImage(img.src)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-rubik font-bold border cursor-pointer ${
                      bannerImage === img.src
                        ? "bg-[#4A69E2] text-white border-[#4A69E2]"
                        : "bg-neutral-50 text-neutral-700 border-neutral-200"
                    }`}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {editingBannerId ? "Update Banner" : "Publish Banner"}
              </button>
              {editingBannerId && (
                <button
                  type="button"
                  onClick={resetBannerForm}
                  className="px-4 py-3 border border-neutral-300 rounded-xl font-rubik font-bold text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: COUPONS */}
      {activeTab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coupons Table */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321] mb-4">
              Active &amp; Scheduled Coupons ({coupons.length})
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                    <th className="py-3 pr-2">Code</th>
                    <th className="py-3 px-2">Discount</th>
                    <th className="py-3 px-2">Usage</th>
                    <th className="py-3 px-2">Expires</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
                  {coupons.map((cpn) => (
                    <tr key={cpn.id}>
                      <td className="py-3.5 pr-2 font-rubik font-extrabold text-[#232321]">
                        {cpn.code}
                      </td>
                      <td className="py-3.5 px-2 font-medium text-[#4A69E2]">
                        {cpn.discountType === "percentage"
                          ? `${cpn.value}% OFF`
                          : `$${cpn.value.toFixed(2)} OFF`}
                      </td>
                      <td className="py-3.5 px-2 text-neutral-600">
                        {cpn.usedCount}/{cpn.usageLimit}
                      </td>
                      <td className="py-3.5 px-2 text-neutral-600">{cpn.expiresAt}</td>
                      <td className="py-3.5 px-2">
                        <button
                          type="button"
                          onClick={() => apiUpdateCoupon(cpn.id, { active: !cpn.active })}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-rubik font-bold uppercase cursor-pointer ${
                            cpn.active
                              ? "bg-green-100 text-green-700"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {cpn.active ? "Active" : "Paused"}
                        </button>
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => apiDeleteCoupon(cpn.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label={`Delete ${cpn.code}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Create Coupon Form */}
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-4"
          >
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Create Coupon Code
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="RIDERS25"
                className={`${inputClass} uppercase font-rubik font-bold`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Discount Type
                </label>
                <select
                  value={couponType}
                  onChange={(e) =>
                    setCouponType(e.target.value as "percentage" | "fixed")
                  }
                  className={inputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Value
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={couponValue}
                  onChange={(e) => setCouponValue(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Min Order ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={couponMinSubtotal}
                  onChange={(e) => setCouponMinSubtotal(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Usage Limit
                </label>
                <input
                  type="number"
                  min="1"
                  value={couponLimit}
                  onChange={(e) => setCouponLimit(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Expiration Date
              </label>
              <input
                type="date"
                value={couponExpiry}
                onChange={(e) => setCouponExpiry(e.target.value)}
                className={inputClass}
              />
            </div>

            {couponError && (
              <p className="text-xs font-medium text-red-600">{couponError}</p>
            )}
            {couponSuccess && (
              <p className="text-xs font-medium text-green-600">{couponSuccess}</p>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 py-3 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              <Plus size={15} />
              <span>Create Coupon</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
