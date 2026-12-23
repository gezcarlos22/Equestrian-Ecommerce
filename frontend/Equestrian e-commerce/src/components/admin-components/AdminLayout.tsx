import { useMemo, useState, type ReactNode } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  CreditCard,
  ExternalLink,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Package,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useProducts } from "../../context/ProductsContext";
import { useOrders } from "../../context/OrdersContext";
import { AdminHeaderProvider, useAdminHeader } from "../../context/AdminHeaderContext";
import type { Product } from "../../data/products";

const ADMIN_CATEGORIES: Product["category"][] = [
  "Horse Equipment",
  "Rider Gear",
  "Horse Care",
  "Riding Apparel",
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminHeaderProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminHeaderProvider>
  );
}

function AdminLayoutInner({ children }: { children: ReactNode }) {
  const { config, activeTab, onTabChange } = useAdminHeader();
  const { user, changePassword, logout } = useAuth();
  const { products } = useProducts();
  const { orders, markAllNotificationsRead } = useOrders();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of ADMIN_CATEGORIES) {
      counts[cat] = products.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [products]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.sku ?? "").toLowerCase().includes(q)
        )
      : products;
    return list.slice(0, 4);
  }, [products, searchQuery]);

  const unreadCount = useMemo(
    () => orders.filter((order) => !order.isRead).length,
    [orders]
  );

  const recentNotifications = useMemo(() => orders.slice(0, 4), [orders]);

  const isProductsActive = location.pathname.startsWith("/admin/products");

  const navItems = [
    { label: "Dashboard", path: "/admin", icon: <LayoutGrid size={17} />, exact: true },
    { label: "All Products", path: "/admin/products", icon: <Package size={17} />, exact: false },
    { label: "Order List", path: "/admin/orders", icon: <ClipboardList size={17} />, exact: false },
    { label: "Customers", path: "/admin/customers", icon: <Users size={17} />, exact: false },
    { label: "Campaign", path: "/admin/campaign", icon: <Megaphone size={17} />, exact: false },
    { label: "Reviews", path: "/admin/reviews", icon: <MessageSquareQuote size={17} />, exact: false },
    { label: "Payment", path: "/admin/payments", icon: <CreditCard size={17} />, exact: false },
    { label: "Settings", path: "/admin/settings", icon: <Settings size={17} />, exact: false },
    { label: "Help", path: "/admin/help", icon: <HelpCircle size={17} />, exact: false },
  ];

  const handleLogout = () => {
    setIsAdminMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePassword(currentPassword, newPassword);
    setPasswordFeedback({ ok: res.ok, text: res.message ?? "" });
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      window.setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordFeedback(null);
      }, 1200);
    }
  };

  const closeAllPopovers = () => {
    setIsNotificationsOpen(false);
    setIsAdminMenuOpen(false);
    setIsSearchOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Brand */}
      <div className="h-20 px-6 flex items-center justify-between border-b border-neutral-100">
        <Link to="/admin" className="flex items-center gap-3">
          <img src="/logo.png" alt="Equestrian Admin" className="h-10 w-auto object-contain" />
          <span className="font-rubik font-black text-lg tracking-tight text-[#232321] uppercase">
            EQUESTRIAN
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-xl hover:bg-neutral-100"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="px-4 py-5 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors ${
                isActive
                  ? "bg-[#4A69E2] text-white shadow-sm"
                  : "text-[#232321] hover:bg-neutral-100"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Categories Accordion */}
      <div className="px-5 py-2 flex-1 overflow-y-auto">
        <button
          type="button"
          onClick={() => setIsCategoriesOpen((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 text-sm font-rubik font-bold text-[#232321] cursor-pointer"
        >
          <span>Categories</span>
          {isCategoriesOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>

        {isCategoriesOpen && (
          <div className="mt-2 flex flex-col gap-2">
            {ADMIN_CATEGORIES.map((category) => {
              const isSelected = isProductsActive && activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    navigate(`/admin/products?category=${encodeURIComponent(category)}`);
                  }}
                  className="w-full flex items-center justify-between py-1.5 text-left text-xs font-open-sans text-neutral-700 hover:text-black cursor-pointer group"
                >
                  <span className={isSelected ? "font-bold text-[#4A69E2]" : ""}>
                    {category}
                  </span>
                  <span
                    className={`min-w-[26px] px-2 py-0.5 rounded-lg text-[11px] font-rubik font-bold text-center transition-colors ${
                      isSelected
                        ? "bg-[#4A69E2] text-white"
                        : "bg-neutral-200/80 text-[#232321] group-hover:bg-neutral-300"
                    }`}
                  >
                    {categoryCounts[category] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-background flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-neutral-200 sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-neutral-200 px-4 sm:px-8 sticky top-0 z-30">
          <div className="min-h-20 py-2 flex items-center justify-between gap-3">
            {/* Left: Mobile menu + Dynamic Title & Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl hover:bg-neutral-100 text-[#232321] shrink-0"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <h1 className="font-rubik font-extrabold text-base sm:text-xl uppercase tracking-tight text-[#232321] truncate">
                  {config.title}
                </h1>
                <p className="text-[11px] sm:text-xs font-open-sans text-neutral-500 truncate">
                  {config.breadcrumb}
                </p>
              </div>
            </div>

            {/* Center: Subsection Tabs (desktop xl+) */}
            {config.tabs && config.tabs.length > 0 && (
              <div className="hidden xl:flex items-center gap-1 bg-[#F5F5F3] p-1 rounded-xl shrink-0">
                {config.tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onTabChange?.(tab.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-rubik font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "bg-[#232321] text-white shadow-sm"
                          : "text-neutral-600 hover:text-[#232321]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

          <div className="flex items-center gap-3 relative">
            {/* Search Toggle / Popover */}
            <div className="relative">
              {isSearchOpen ? (
                <div className="flex items-center border border-[#4A69E2] rounded-xl px-3 py-1.5 bg-white w-52 sm:w-64">
                  <Search size={16} className="text-neutral-500 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    autoFocus
                    className="w-full text-xs font-open-sans text-[#232321] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="text-neutral-400 hover:text-black ml-1 cursor-pointer"
                    aria-label="Close search"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeAllPopovers();
                    setIsSearchOpen(true);
                  }}
                  className="p-2 rounded-xl hover:bg-neutral-100 text-[#232321] cursor-pointer"
                  aria-label="Search products"
                >
                  <Search size={20} />
                </button>
              )}

              {isSearchOpen && (
                <div className="absolute right-0 top-12 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-neutral-200 p-4 z-40">
                  <h4 className="font-rubik font-bold text-sm text-[#232321] mb-3">
                    Products
                  </h4>
                  {searchMatches.length === 0 ? (
                    <p className="text-xs text-neutral-500 py-2">No matching products found.</p>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {searchMatches.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                            navigate(`/admin/products/${item.id}`);
                          }}
                          className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-neutral-100 text-left transition-colors cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover bg-neutral-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-rubik font-bold text-[#232321] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-neutral-500">
                              ${item.price.toFixed(2)} · Stock: {item.stock}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <Link
                    to="/admin/products"
                    onClick={() => setIsSearchOpen(false)}
                    className="block mt-3 pt-2 border-t border-neutral-100 text-xs font-rubik font-bold text-[#4A69E2] hover:underline"
                  >
                    See all products
                  </Link>
                </div>
              )}
            </div>

            {/* Notifications Bell / Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !isNotificationsOpen;
                  closeAllPopovers();
                  setIsNotificationsOpen(next);
                }}
                className={`relative p-2 rounded-xl transition-colors cursor-pointer ${
                  isNotificationsOpen
                    ? "bg-[#4A69E2]/10 text-[#4A69E2]"
                    : "hover:bg-neutral-100 text-[#232321]"
                }`}
                aria-label="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4A69E2]" />
                )}
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-neutral-200 p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-rubik font-bold text-base text-[#232321]">
                      Notifications
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500 cursor-pointer"
                      aria-label="Close notifications"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {recentNotifications.map((order) => {
                      const firstItem = order.items[0];
                      return (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            navigate(`/admin/orders/${order.id}`);
                          }}
                          className="flex items-center justify-between gap-3 p-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={firstItem?.productImage || "/prod-png.png"}
                              alt={firstItem?.productName || "Order"}
                              className="w-11 h-11 rounded-xl object-cover bg-white shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-rubik font-bold text-[#232321] truncate">
                                {firstItem?.productName || `Order #${order.id}`}
                              </p>
                              <p className="text-xs font-bold text-neutral-700">
                                ${order.total.toFixed(2)}
                              </p>
                              <p className="text-[11px] text-neutral-500">{order.date}</p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-[#4A69E2] text-white text-[11px] font-rubik font-bold shrink-0">
                            {order.status === "Delivered" ? "Sold" : order.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1.5 text-[11px] font-rubik font-bold uppercase tracking-wider text-neutral-600 hover:text-black cursor-pointer"
                    >
                      <Check size={14} />
                      <span>Mark all as read</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        navigate("/admin/orders");
                      }}
                      className="px-3.5 py-2 bg-[#232321] hover:bg-black text-white rounded-xl text-[11px] font-rubik font-bold uppercase tracking-wider cursor-pointer"
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ADMIN Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !isAdminMenuOpen;
                  closeAllPopovers();
                  setIsAdminMenuOpen(next);
                }}
                className={`px-4 py-2 rounded-xl border text-xs font-rubik font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
                  isAdminMenuOpen
                    ? "bg-[#4A69E2] border-[#4A69E2] text-white"
                    : "bg-white border-neutral-300 text-[#232321] hover:bg-neutral-50"
                }`}
              >
                <span>ADMIN</span>
                <ChevronDown size={15} />
              </button>

              {isAdminMenuOpen && (
                <div className="absolute right-0 top-12 w-60 bg-white rounded-2xl shadow-xl border border-neutral-200 p-4 z-40">
                  <div className="pb-3 border-b border-neutral-100">
                    <p className="font-rubik font-bold text-sm text-[#232321]">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
                  </div>

                  <div className="pt-2 flex flex-col gap-1">
                    <Link
                      to="/home"
                      onClick={() => setIsAdminMenuOpen(false)}
                      className="flex items-center justify-between px-2 py-2.5 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider text-[#232321] hover:bg-neutral-100"
                    >
                      <span>View Storefront</span>
                      <ExternalLink size={14} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAdminMenuOpen(false);
                        setIsPasswordModalOpen(true);
                      }}
                      className="flex items-center justify-between px-2 py-2.5 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider text-[#232321] hover:bg-neutral-100 cursor-pointer"
                    >
                      <span>Change Password</span>
                      <ChevronRight size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-between px-2 py-2.5 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <span>Log Out</span>
                      <LogOut size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>

          {/* Mobile / Tablet Subsection Tabs */}
          {config.tabs && config.tabs.length > 0 && (
            <div className="xl:hidden pb-2.5 pt-0.5 overflow-x-auto">
              <div className="inline-flex items-center gap-1 bg-[#F5F5F3] p-1 rounded-xl min-w-max">
                {config.tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onTabChange?.(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-rubik font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "bg-[#232321] text-white shadow-sm"
                          : "text-neutral-600 hover:text-[#232321]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>

        {/* Admin Footer */}
        <footer className="px-4 sm:px-8 py-4 border-t border-neutral-300/70 flex flex-col sm:flex-row justify-between items-center text-xs text-neutral-600 gap-2">
          <span>© 2026 Equestrian Admin Dashboard</span>
          <div className="flex items-center gap-4">
            <Link to="/home" className="hover:text-black">
              Storefront
            </Link>
            <Link to="/admin/products" className="hover:text-black">
              Products
            </Link>
            <Link to="/admin/orders" className="hover:text-black">
              Orders
            </Link>
            <Link to="/about" className="hover:text-black">
              About
            </Link>
          </div>
        </footer>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold font-rubik text-[#232321] uppercase">
                Change Password
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setPasswordFeedback(null);
                }}
                className="p-1.5 rounded-xl hover:bg-neutral-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-sm focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-sm focus:outline-none focus:border-black"
                />
              </div>

              {passwordFeedback && (
                <p
                  className={`text-xs font-medium ${
                    passwordFeedback.ok ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {passwordFeedback.text}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordFeedback(null);
                  }}
                  className="px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#232321] hover:bg-black text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
