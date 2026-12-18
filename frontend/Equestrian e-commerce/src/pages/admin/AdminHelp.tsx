import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  Megaphone,
  MessageSquareQuote,
  Package,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const HELP_MODULES = [
  {
    title: "Products & Catalog Sync",
    path: "/admin/products",
    icon: <Package size={20} className="text-[#4A69E2]" />,
    summary:
      "Create, edit, or remove equestrian products. Changes update the shared ProductsContext and appear immediately in Home, Shop, Product Details, and Cart.",
    tips: [
      "Assign accurate stock per product so client cart validation prevents overselling.",
      "Use badges (New, Sale, Trending) to automatically feature items in Home carousels.",
    ],
  },
  {
    title: "Order Management",
    path: "/admin/orders",
    icon: <ClipboardList size={20} className="text-[#4A69E2]" />,
    summary:
      "Monitor all customer purchases, bulk-update statuses from the Order List, or inspect individual line items, shipping addresses, and internal notes.",
    tips: [
      "New orders placed by shoppers during Checkout appear instantly at the top of Order List.",
      "Click any order row to edit its status or print a packing slip.",
    ],
  },
  {
    title: "Customers & Purchase History",
    path: "/admin/customers",
    icon: <Users size={20} className="text-[#4A69E2]" />,
    summary:
      "Search registered riders and buyers by name or email, inspect lifetime spend, VIP tier status, and jump directly to any customer's past orders.",
    tips: [
      "VIP status is automatically highlighted for repeat riders or orders totaling $300+.",
      "Use customer emails to verify shipping details before dispatching.",
    ],
  },
  {
    title: "Campaigns, Banners & Coupons",
    path: "/admin/campaign",
    icon: <Megaphone size={20} className="text-[#4A69E2]" />,
    summary:
      "Review conversion analytics, compose segmented customer emails, reorder/toggle promotional banners, and manage discount codes connected directly to Cart & Checkout.",
    tips: [
      "Coupons support percentage or fixed-dollar discounts, minimum subtotals, and expiration dates.",
      "Deactivating a banner hides it cleanly from the public Home or Shop view without deleting it.",
    ],
  },
  {
    title: "Reviews Moderation",
    path: "/admin/reviews",
    icon: <MessageSquareQuote size={20} className="text-[#4A69E2]" />,
    summary:
      "Approve, hide, or respond to customer product reviews. Only approved reviews render in the public Home and About Reviews sections.",
    tips: [
      "Adding an official store reply displays a branded response inside the customer's review card.",
      "Hide off-topic submissions without permanently deleting audit records.",
    ],
  },
  {
    title: "Payments & Gateways",
    path: "/admin/payments",
    icon: <CreditCard size={20} className="text-[#4A69E2]" />,
    summary:
      "Track gross volume, settled payments, and pending captures, and enable or disable checkout payment methods (Credit Card, PayPal, Bank Transfer).",
    tips: [
      "At least one checkout payment method remains enabled so shoppers can always complete orders.",
      "Filter the transaction ledger by status or gateway method to reconcile daily settlements.",
    ],
  },
  {
    title: "Site Settings & Size Guide",
    path: "/admin/settings",
    icon: <Settings size={20} className="text-[#4A69E2]" />,
    summary:
      "Centralized editor for Home Hero slides, About value cards, Services highlights, Rider & Saddle Size Guide, and the Contact CTA banner.",
    tips: [
      "Updates persist to localStorage and sync immediately to both Home and About pages.",
      "Use Reset Defaults anytime to restore the original store copy.",
    ],
  },
];

export default function AdminHelp() {
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
          Admin Help &amp; Documentation
        </h1>
        <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
          Home &gt; Help — Internal operations &amp; storefront sync guide
        </p>
      </div>

      {/* Sync Overview Banner */}
      <div className="bg-[#4A69E2] text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-rubik font-bold uppercase tracking-wider text-white/90">
            <RefreshCw size={15} />
            <span>Single Source of Truth Architecture</span>
          </div>
          <h2 className="text-2xl font-black font-rubik uppercase">
            How Admin Changes Sync With The Storefront
          </h2>
          <p className="text-sm font-open-sans text-white/85 leading-relaxed">
            Every update made to Products, Banners, Coupons, Reviews, Payment Gateways, or Site Settings is saved to the centralized persistent store and reflected in real time across customer browsing, Cart, Checkout, and About Us.
          </p>
        </div>

        <Link
          to="/home"
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider shrink-0 self-start md:self-auto"
        >
          <span>Preview Storefront</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Module Guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {HELP_MODULES.map((mod) => (
          <article
            key={mod.title}
            className="bg-white rounded-2xl p-6 shadow-xs border border-neutral-200/60 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#4A69E2]/10 flex items-center justify-center shrink-0">
                  {mod.icon}
                </div>
                <h3 className="text-base font-extrabold font-rubik text-[#232321]">
                  {mod.title}
                </h3>
              </div>

              <p className="text-xs sm:text-sm font-open-sans text-neutral-600 leading-relaxed">
                {mod.summary}
              </p>

              <ul className="space-y-1.5 text-xs font-open-sans text-neutral-700 bg-neutral-50 rounded-xl p-3.5 border border-neutral-200/70">
                {mod.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#4A69E2] font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={mod.path}
              className="inline-flex items-center gap-1.5 text-xs font-rubik font-bold uppercase tracking-wider text-[#4A69E2] hover:underline"
            >
              <span>Open {mod.title.split(" ")[0]}</span>
              <ArrowRight size={14} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
