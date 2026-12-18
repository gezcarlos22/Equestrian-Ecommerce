import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEYS = {
  settings: "equestrian_site_settings_v1",
  banners: "equestrian_banners_v1",
  coupons: "equestrian_coupons_v1",
  reviews: "equestrian_reviews_v1",
  campaigns: "equestrian_email_campaigns_v1",
  paymentMethods: "equestrian_payment_methods_v1",
};

export interface HeroSlideConfig {
  id: number;
  subtitle: string;
  title: string;
  description: string;
  buttonText: string;
  image: string;
  buttonColor: string;
}

export interface ValueCardConfig {
  id: number;
  title: string;
  description: string;
}

export interface ServiceItemConfig {
  id: number;
  iconKey: "truck" | "headphones" | "rotate" | "shield";
  title: string;
  description: string;
}

export interface MeasurementGuideItem {
  id: string;
  title: string;
  badge: string;
  howToMeasure: string;
  fitTip: string;
}

export interface RiderSizeRow {
  size: string;
  headCm: string;
  chestCm: string;
  waistCm: string;
  bootEuUs: string;
}

export interface SaddleSizeRow {
  seatInches: string;
  riderPantSize: string;
  gulletWidth: string;
  flapLength: string;
}

export interface SizeGuideConfig {
  title: string;
  subtitle: string;
  riderItems: MeasurementGuideItem[];
  riderChart: RiderSizeRow[];
  saddleItems: MeasurementGuideItem[];
  saddleChart: SaddleSizeRow[];
}

export interface SiteSettings {
  homeHeroSlides: HeroSlideConfig[];
  aboutHeroSlides: HeroSlideConfig[];
  aboutValuesImage: string;
  aboutValues: ValueCardConfig[];
  servicesTitle: string;
  servicesImage: string;
  services: ServiceItemConfig[];
  sizeGuide: SizeGuideConfig;
  contactTitle: string;
  contactHeadline: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
}

export type BannerPlacement = "shop-banner" | "home-sale" | "home-trending" | "promo-strip";

export interface PromoBannerConfig {
  id: string;
  placement: BannerPlacement;
  subtitle: string;
  title: string;
  description: string;
  buttonText: string;
  image: string;
  active: boolean;
  order: number;
}

export interface CouponCode {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  value: number;
  minSubtotal: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export type ReviewStatus = "approved" | "pending" | "hidden";

export interface ManagedReview {
  id: string;
  title: string;
  comment: string;
  rating: number;
  userName: string;
  userAvatar: string;
  productImage: string;
  productName: string;
  status: ReviewStatus;
  adminReply?: string;
  date: string;
}

export interface EmailCampaignRecord {
  id: string;
  segment: string;
  subject: string;
  body: string;
  recipientsCount: number;
  sentAt: string;
}

export interface PaymentMethodConfig {
  id: "credit" | "paypal" | "bank";
  name: string;
  description: string;
  enabled: boolean;
  processingFee: string;
}

const INITIAL_SETTINGS: SiteSettings = {
  homeHeroSlides: [
    {
      id: 1,
      subtitle: "Professional Equipment",
      title: "Premium Gear",
      description:
        "Discover unmatched quality in professional riding apparel, horse equipment, and safety gear.",
      buttonText: "See Store",
      image: "/hero.jpg",
      buttonColor: "bg-[#4f6ef2] hover:bg-[#3b59d4]",
    },
    {
      id: 2,
      subtitle: "Limited time only",
      title: "Get 30% off",
      description:
        "Footwear made with your comfort in mind so you can put all of your focus into your next session.",
      buttonText: "Shop Sale",
      image: "/banerShop.jpg",
      buttonColor: "bg-[#ff4444] hover:bg-[#e63939]",
    },
    {
      id: 3,
      subtitle: "New Arrivals",
      title: "The Winter Collection",
      description:
        "Explore performance thermal blankets and weather-resistant jackets designed for tough sessions.",
      buttonText: "Explore New Drops",
      image: "/categ4.jpg",
      buttonColor: "bg-[#2ecc71] hover:bg-[#27ae60]",
    },
  ],
  aboutHeroSlides: [
    {
      id: 1,
      subtitle: "Our Heritage",
      title: "Built For Riders",
      description:
        "Dedicated to equestrian excellence, crafting reliable riding gear and horse care essentials for every discipline.",
      buttonText: "Explore Store",
      image: "/hero.jpg",
      buttonColor: "bg-[#4A69E2] hover:bg-[#3b59d4]",
    },
    {
      id: 2,
      subtitle: "Equestrian Craft",
      title: "Quality In Every Detail",
      description:
        "Selected and tested alongside experienced riders to ensure comfort, safety, and lasting durability.",
      buttonText: "View Collection",
      image: "/categ2.jpg",
      buttonColor: "bg-[#4A69E2] hover:bg-[#3b59d4]",
    },
    {
      id: 3,
      subtitle: "Rider Community",
      title: "Ride With Confidence",
      description:
        "From daily schooling sessions to competitive arenas, we support horse and rider every step of the way.",
      buttonText: "Contact Us",
      image: "/categ4.jpg",
      buttonColor: "bg-[#4A69E2] hover:bg-[#3b59d4]",
    },
  ],
  aboutValuesImage: "/categ4.jpg",
  aboutValues: [
    {
      id: 1,
      title: "OUR MISSION",
      description:
        "To equip every rider and horse with thoughtfully crafted gear that blends comfort, safety, and timeless equestrian performance.",
    },
    {
      id: 2,
      title: "CRAFTED FOR EXCELLENCE",
      description:
        "Every saddle pad, boot, and riding essential is tested alongside experienced equestrians for lasting durability in the arena and on the trail.",
    },
  ],
  servicesTitle: "SERVICES",
  servicesImage: "/categ4.jpg",
  services: [
    {
      id: 1,
      iconKey: "truck",
      title: "FREE SHIPPING",
      description: "Enjoy free shipping on all orders above $100",
    },
    {
      id: 2,
      iconKey: "headphones",
      title: "SUPPORT 24/7",
      description: "Our support team is there to help you for queries",
    },
    {
      id: 3,
      iconKey: "rotate",
      title: "30 DAYS RETURN",
      description: "Simply return it within 30 days for an exchange",
    },
    {
      id: 4,
      iconKey: "shield",
      title: "100% SECURE PAY",
      description: "Your payments are secured with trusted encryption",
    },
  ],
  sizeGuide: {
    title: "SIZE & MEASUREMENT GUIDE",
    subtitle:
      "Take accurate measurements for rider apparel and horse saddles to ensure comfort, safety, and balanced performance.",
    riderItems: [
      {
        id: "rider-head",
        title: "Helmet / Head",
        badge: "Safety Fit",
        howToMeasure:
          "Wrap a flexible tape horizontally 1 cm above your eyebrows and ears around the widest part of your head.",
        fitTip:
          "If between sizes, pick the larger dial-fit shell and adjust the rear dial until snug without pressure points.",
      },
      {
        id: "rider-torso",
        title: "Torso / Jackets & Vests",
        badge: "Apparel",
        howToMeasure:
          "Measure the fullest part of your chest under the arms while keeping the tape level across your shoulder blades.",
        fitTip:
          "Show jackets should allow full arm reach over fences; safety vests must sit 2-3 cm above the cantle when seated.",
      },
      {
        id: "rider-legs",
        title: "Legs & Waist / Breeches",
        badge: "Lower Body",
        howToMeasure:
          "Measure natural waist above the hip bone and full hip circumference; measure inseam from crotch to ankle bone.",
        fitTip:
          "Breeches should fit like a second skin without bunching behind the knee inside tall riding boots.",
      },
      {
        id: "rider-boots",
        title: "Footwear / Tall Boots",
        badge: "Foot & Calf",
        howToMeasure:
          "Measure foot length standing barefoot, plus calf circumference at the widest point wearing breeches and riding socks, and floor-to-back-of-knee height.",
        fitTip:
          "New leather tall boots drop 1-1.5 cm at the ankle after breaking in; start slightly snug at the top.",
      },
    ],
    riderChart: [
      { size: "XS", headCm: "52 - 54 cm", chestCm: "80 - 85 cm", waistCm: "62 - 67 cm", bootEuUs: "EU 36 / US 6" },
      { size: "S", headCm: "55 - 56 cm", chestCm: "86 - 91 cm", waistCm: "68 - 73 cm", bootEuUs: "EU 38 / US 7.5" },
      { size: "M", headCm: "57 - 58 cm", chestCm: "92 - 97 cm", waistCm: "74 - 79 cm", bootEuUs: "EU 40 / US 9" },
      { size: "L", headCm: "59 - 60 cm", chestCm: "98 - 104 cm", waistCm: "80 - 86 cm", bootEuUs: "EU 42 / US 10.5" },
      { size: "XL", headCm: "61 - 62 cm", chestCm: "105 - 112 cm", waistCm: "87 - 94 cm", bootEuUs: "EU 44 / US 11.5" },
    ],
    saddleItems: [
      {
        id: "saddle-seat",
        title: "Rider Seat Size (Inches)",
        badge: "Seat Length",
        howToMeasure:
          "Measure diagonally from the center of the pommel nail head to the center of the cantle; alternatively measure seated femur length (hip to knee).",
        fitTip:
          "Leave a flat hand's width (~4 fingers) behind your seat on the cantle so your pelvis stays centered.",
      },
      {
        id: "saddle-tree",
        title: "Tree / Gullet & Wither Fit",
        badge: "Horse Shoulder",
        howToMeasure:
          "Use a flexible curve gauge 2 fingers behind the horse's shoulder blade (scapula) to capture the wither angle and gullet clearance.",
        fitTip:
          "Ensure 2.5-3 fingers of vertical wither clearance under load and at least a 4-finger spinal channel.",
      },
      {
        id: "saddle-panels",
        title: "Panel & Flap Length",
        badge: "Back & Leg",
        howToMeasure:
          "Check that saddle panels stop before the horse's 18th thoracic rib; match flap length to rider thigh length and stirrup discipline.",
        fitTip:
          "Jumping requires shorter, forward-cut flaps; dressage uses longer straighter flaps for an elongated leg.",
      },
      {
        id: "saddle-depth",
        title: "Seat Depth & Knee Blocks",
        badge: "Balance",
        howToMeasure:
          "Evaluate rider discipline: flat/open seats allow hip freedom over fences, while deep seats stabilize pelvic alignment in dressage.",
        fitTip:
          "Velcro or molded knee blocks should support the front of the thigh without forcing the knee outward.",
      },
    ],
    saddleChart: [
      { seatInches: '16.5"', riderPantSize: "XS / US 0-2", gulletWidth: "Narrow - Medium (28-30 cm)", flapLength: 'Short (12.5" - 13")' },
      { seatInches: '17.0"', riderPantSize: "S / US 4-6", gulletWidth: "Medium (30-31 cm)", flapLength: 'Regular (13.5" - 14")' },
      { seatInches: '17.5"', riderPantSize: "M / US 8-10", gulletWidth: "Medium-Wide (32 cm)", flapLength: 'Regular / Long (14" - 14.5")' },
      { seatInches: '18.0"', riderPantSize: "L-XL / US 12+", gulletWidth: "Wide / X-Wide (33-35 cm)", flapLength: 'Long (14.5" - 15.5")' },
    ],
  },
  contactTitle: "CONTACT",
  contactHeadline: "JOIN OUR CLUB & GET 15% OFF",
  contactPhone: "+1 (234) 567-890",
  contactEmail: "example@mail.com",
  contactAddress: "1240 Saddlebrook Rd, Lexington, KY",
};

const INITIAL_BANNERS: PromoBannerConfig[] = [
  {
    id: "banner-shop",
    placement: "shop-banner",
    subtitle: "Limited time only",
    title: "Get 30% off",
    description:
      "Footwear made with your comfort in mind so you can put all of your focus into your next session.",
    buttonText: "Shop Sale",
    image: "/banerShop.jpg",
    active: true,
    order: 1,
  },
  {
    id: "banner-home-sale",
    placement: "home-sale",
    subtitle: "Seasonal Deals",
    title: "End of Season Sale",
    description: "Stock up on riding gear, apparel, and more while the deals last.",
    buttonText: "Buy Offers",
    image: "/promo-sale.jpg",
    active: true,
    order: 2,
  },
  {
    id: "banner-home-trending",
    placement: "home-trending",
    subtitle: "Rider Favorites",
    title: "THE SEASON'S BEST",
    description:
      "Premium performance gear for horse and rider. Elevate your ride with our top-rated selections.",
    buttonText: "THE COLLECTION",
    image: "/promo-trending.jpg",
    active: true,
    order: 3,
  },
];

const INITIAL_COUPONS: CouponCode[] = [
  {
    id: "cpn-1",
    code: "CLUB15",
    discountType: "percentage",
    value: 15,
    minSubtotal: 0,
    usageLimit: 500,
    usedCount: 42,
    expiresAt: "2026-12-31",
    active: true,
  },
  {
    id: "cpn-2",
    code: "EQUUS10",
    discountType: "percentage",
    value: 10,
    minSubtotal: 50,
    usageLimit: 300,
    usedCount: 19,
    expiresAt: "2026-12-31",
    active: true,
  },
  {
    id: "cpn-3",
    code: "SADDLE20",
    discountType: "fixed",
    value: 20,
    minSubtotal: 120,
    usageLimit: 100,
    usedCount: 8,
    expiresAt: "2026-12-31",
    active: true,
  },
];

const INITIAL_REVIEWS: ManagedReview[] = [
  {
    id: "rev-1",
    title: "Good Quality",
    comment: "I highly recommend buying from this equestrian store.",
    rating: 5.0,
    userName: "Carlos",
    userAvatar: "/user1.png",
    productImage: "/review1.jpg",
    productName: "Heritage Leather Bridle",
    status: "approved",
    adminReply: "Thank you for riding with us, Carlos!",
    date: "Feb 14, 2026",
  },
  {
    id: "rev-2",
    title: "Good Quality",
    comment: "The turnout blanket fits perfectly and handles winter weather.",
    rating: 5.0,
    userName: "Cecilia",
    userAvatar: "/user1.png",
    productImage: "/review2.jpg",
    productName: "Alpine Turnout Blanket",
    status: "approved",
    date: "Feb 12, 2026",
  },
  {
    id: "rev-3",
    title: "Good Quality",
    comment: "Comfortable riding gloves with great grip on the reins.",
    rating: 5.0,
    userName: "Emilse",
    userAvatar: "/user1.png",
    productImage: "/review3.jpg",
    productName: "Sport Grip Riding Gloves",
    status: "approved",
    date: "Feb 10, 2026",
  },
  {
    id: "rev-4",
    title: "Great Comfort",
    comment: "Reliable sizing and top-notch customer care on exchanges.",
    rating: 5.0,
    userName: "Mateo",
    userAvatar: "/user1.png",
    productImage: "/review1.jpg",
    productName: "Equinavia Crown Mips Helmet",
    status: "approved",
    date: "Feb 08, 2026",
  },
  {
    id: "rev-5",
    title: "Built to Last",
    comment: "My horse stays warm and dry during every cold morning.",
    rating: 5.0,
    userName: "Sofia",
    userAvatar: "/user1.png",
    productImage: "/review2.jpg",
    productName: "Alpine Turnout Blanket",
    status: "approved",
    date: "Feb 05, 2026",
  },
  {
    id: "rev-6",
    title: "Rider Favorite",
    comment: "Outstanding stitching and support for long training days.",
    rating: 5.0,
    userName: "Lucas",
    userAvatar: "/user1.png",
    productImage: "/review3.jpg",
    productName: "Winter Thermal Riding Gloves",
    status: "approved",
    date: "Feb 03, 2026",
  },
  {
    id: "rev-7",
    title: "Smooth Delivery",
    comment: "Arrived quickly before our weekend jumping clinic.",
    rating: 4.0,
    userName: "Valeria",
    userAvatar: "/user1.png",
    productImage: "/review1.jpg",
    productName: "Pro Jump Tendon Boots",
    status: "pending",
    date: "Feb 01, 2026",
  },
];

const INITIAL_CAMPAIGNS: EmailCampaignRecord[] = [
  {
    id: "camp-1",
    segment: "All Customers",
    subject: "Winter Equestrian Gear — Save 15% with CLUB15",
    body: "Stay warm in the arena with our thermal blankets, gloves, and tall boots.",
    recipientsCount: 142,
    sentAt: "Feb 14, 2026",
  },
  {
    id: "camp-2",
    segment: "Repeat Buyers",
    subject: "New Arrivals: Dressage & Jumping Saddles",
    body: "Explore our new anatomical bridles and fitted saddle collection.",
    recipientsCount: 58,
    sentAt: "Feb 05, 2026",
  },
];

const INITIAL_PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: "credit",
    name: "Credit / Debit Card",
    description: "Visa, Mastercard & American Express with 256-bit encryption.",
    enabled: true,
    processingFee: "2.9% + $0.30",
  },
  {
    id: "paypal",
    name: "PayPal Express",
    description: "Fast one-click checkout with PayPal buyer protection.",
    enabled: true,
    processingFee: "3.4% + $0.30",
  },
  {
    id: "bank",
    name: "Bank Transfer",
    description: "Direct ACH / wire settlement for barn & club bulk orders.",
    enabled: true,
    processingFee: "0.8%",
  },
];

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface SiteConfigContextValue {
  settings: SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  resetSettings: () => SiteSettings;
  banners: PromoBannerConfig[];
  addBanner: (banner: Omit<PromoBannerConfig, "id">) => void;
  updateBanner: (id: string, updates: Partial<PromoBannerConfig>) => void;
  deleteBanner: (id: string) => void;
  moveBanner: (id: string, direction: "up" | "down") => void;
  coupons: CouponCode[];
  addCoupon: (coupon: Omit<CouponCode, "id" | "usedCount">) => { ok: boolean; message?: string };
  updateCoupon: (id: string, updates: Partial<CouponCode>) => void;
  deleteCoupon: (id: string) => void;
  incrementCouponUsage: (code: string) => void;
  reviews: ManagedReview[];
  updateReviewStatus: (id: string, status: ReviewStatus) => void;
  replyToReview: (id: string, reply: string) => void;
  deleteReview: (id: string) => void;
  emailCampaigns: EmailCampaignRecord[];
  sendEmailCampaign: (input: Omit<EmailCampaignRecord, "id" | "sentAt">) => EmailCampaignRecord;
  paymentMethods: PaymentMethodConfig[];
  togglePaymentMethod: (id: PaymentMethodConfig["id"]) => void;
}

const SiteConfigContext = createContext<SiteConfigContextValue | undefined>(undefined);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(() =>
    loadStored(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [banners, setBanners] = useState<PromoBannerConfig[]>(() =>
    loadStored(STORAGE_KEYS.banners, INITIAL_BANNERS)
  );
  const [coupons, setCoupons] = useState<CouponCode[]>(() =>
    loadStored(STORAGE_KEYS.coupons, INITIAL_COUPONS)
  );
  const [reviews, setReviews] = useState<ManagedReview[]>(() =>
    loadStored(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaignRecord[]>(() =>
    loadStored(STORAGE_KEYS.campaigns, INITIAL_CAMPAIGNS)
  );
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>(() =>
    loadStored(STORAGE_KEYS.paymentMethods, INITIAL_PAYMENT_METHODS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.banners, JSON.stringify(banners));
    } catch {
      // Ignore quota errors
    }
  }, [banners]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.coupons, JSON.stringify(coupons));
    } catch {
      // Ignore quota errors
    }
  }, [coupons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      // Ignore quota errors
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.campaigns, JSON.stringify(emailCampaigns));
    } catch {
      // Ignore quota errors
    }
  }, [emailCampaigns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.paymentMethods, JSON.stringify(paymentMethods));
    } catch {
      // Ignore quota errors
    }
  }, [paymentMethods]);

  const updateSettings = (updates: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const resetSettings = () => {
    setSettings(INITIAL_SETTINGS);
    return INITIAL_SETTINGS;
  };

  const addBanner = (banner: Omit<PromoBannerConfig, "id">) => {
    const newBanner: PromoBannerConfig = {
      ...banner,
      id: `banner-${Date.now()}`,
    };
    setBanners((prev) => [...prev, newBanner]);
  };

  const updateBanner = (id: string, updates: Partial<PromoBannerConfig>) => {
    setBanners((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteBanner = (id: string) => {
    setBanners((prev) => prev.filter((item) => item.id !== id));
  };

  const moveBanner = (id: string, direction: "up" | "down") => {
    setBanners((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((b) => b.id === id);
      if (index < 0) return prev;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return prev;

      const swapped = [...sorted];
      const temp = swapped[index];
      swapped[index] = swapped[targetIndex];
      swapped[targetIndex] = temp;

      return swapped.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
  };

  const addCoupon = (coupon: Omit<CouponCode, "id" | "usedCount">) => {
    const normalizedCode = coupon.code.trim().toUpperCase();
    if (!normalizedCode) {
      return { ok: false, message: "Coupon code cannot be empty." };
    }
    if (coupons.some((c) => c.code === normalizedCode)) {
      return { ok: false, message: "A coupon with this code already exists." };
    }
    const created: CouponCode = {
      ...coupon,
      code: normalizedCode,
      id: `cpn-${Date.now()}`,
      usedCount: 0,
    };
    setCoupons((prev) => [created, ...prev]);
    return { ok: true };
  };

  const updateCoupon = (id: string, updates: Partial<CouponCode>) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...updates,
              code: updates.code ? updates.code.trim().toUpperCase() : c.code,
            }
          : c
      )
    );
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const incrementCouponUsage = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    setCoupons((prev) =>
      prev.map((c) =>
        c.code === normalized ? { ...c, usedCount: c.usedCount + 1 } : c
      )
    );
  };

  const updateReviewStatus = (id: string, status: ReviewStatus) => {
    setReviews((prev) =>
      prev.map((rev) => (rev.id === id ? { ...rev, status } : rev))
    );
  };

  const replyToReview = (id: string, reply: string) => {
    setReviews((prev) =>
      prev.map((rev) => (rev.id === id ? { ...rev, adminReply: reply.trim() } : rev))
    );
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((rev) => rev.id !== id));
  };

  const sendEmailCampaign = (input: Omit<EmailCampaignRecord, "id" | "sentAt">) => {
    const record: EmailCampaignRecord = {
      ...input,
      id: `camp-${Date.now()}`,
      sentAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
    };
    setEmailCampaigns((prev) => [record, ...prev]);
    return record;
  };

  const togglePaymentMethod = (id: PaymentMethodConfig["id"]) => {
    setPaymentMethods((prev) =>
      prev.map((method) =>
        method.id === id ? { ...method, enabled: !method.enabled } : method
      )
    );
  };

  return (
    <SiteConfigContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        banners,
        addBanner,
        updateBanner,
        deleteBanner,
        moveBanner,
        coupons,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        incrementCouponUsage,
        reviews,
        updateReviewStatus,
        replyToReview,
        deleteReview,
        emailCampaigns,
        sendEmailCampaign,
        paymentMethods,
        togglePaymentMethod,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error("useSiteConfig must be used within a SiteConfigProvider");
  }
  return ctx;
}
