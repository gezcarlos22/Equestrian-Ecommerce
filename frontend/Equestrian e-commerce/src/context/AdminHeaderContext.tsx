import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";

export interface AdminHeaderTab {
  id: string;
  label: string;
}

export interface AdminSectionConfig {
  title: string;
  breadcrumb: string;
  tabs?: AdminHeaderTab[];
}

export const ADMIN_SECTION_CONFIG: Record<string, AdminSectionConfig> = {
  "/admin": {
    title: "Dashboard",
    breadcrumb: "Home > Dashboard",
  },
  "/admin/products": {
    title: "All Products",
    breadcrumb: "Home > All Products",
  },
  "/admin/products/new": {
    title: "Add New Product",
    breadcrumb: "Home > All Products > Add New Product",
  },
  "/admin/products/:id": {
    title: "Product Details",
    breadcrumb: "Home > All Products > Product Details",
  },
  "/admin/orders": {
    title: "Order List",
    breadcrumb: "Home > Order List",
  },
  "/admin/orders/:id": {
    title: "Order Details",
    breadcrumb: "Home > Order List > Order Details",
  },
  "/admin/customers": {
    title: "Customers",
    breadcrumb: "Home > Customers",
  },
  "/admin/campaign": {
    title: "Campaign",
    breadcrumb: "Home > Campaign",
    tabs: [
      { id: "analytics", label: "Analytics" },
      { id: "emails", label: "Customer Mails" },
      { id: "banners", label: "Banners" },
      { id: "coupons", label: "Coupons" },
    ],
  },
  "/admin/reviews": {
    title: "Reviews",
    breadcrumb: "Home > Reviews",
  },
  "/admin/payments": {
    title: "Payment",
    breadcrumb: "Home > Payment",
  },
  "/admin/settings": {
    title: "Settings",
    breadcrumb: "Home > Settings",
    tabs: [
      { id: "hero", label: "Home Hero" },
      { id: "about", label: "About & Values" },
      { id: "services", label: "Services" },
      { id: "size-guide", label: "Size Guide" },
      { id: "contact", label: "Contact" },
    ],
  },
  "/admin/help": {
    title: "Help",
    breadcrumb: "Home > Help",
  },
};

export function resolveAdminSection(pathname: string): AdminSectionConfig {
  if (ADMIN_SECTION_CONFIG[pathname]) {
    return ADMIN_SECTION_CONFIG[pathname];
  }
  if (pathname.startsWith("/admin/products/")) {
    return ADMIN_SECTION_CONFIG["/admin/products/:id"];
  }
  if (pathname.startsWith("/admin/orders/")) {
    return ADMIN_SECTION_CONFIG["/admin/orders/:id"];
  }
  return ADMIN_SECTION_CONFIG["/admin"];
}

interface AdminHeaderContextValue {
  config: AdminSectionConfig;
  activeTab: string;
  onTabChange?: (tabId: string) => void;
  setTabHandler: (activeTab: string, handler: (tabId: string) => void) => void;
  clearTabHandler: () => void;
}

const AdminHeaderContext = createContext<AdminHeaderContextValue | undefined>(
  undefined
);

export function AdminHeaderProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const config = useMemo(() => resolveAdminSection(pathname), [pathname]);

  const [activeTab, setActiveTab] = useState<string>(
    config.tabs?.[0]?.id ?? ""
  );
  const [tabHandler, setTabHandlerState] = useState<
    ((tabId: string) => void) | undefined
  >(undefined);

  useEffect(() => {
    setActiveTab(config.tabs?.[0]?.id ?? "");
    setTabHandlerState(undefined);
  }, [pathname, config.tabs]);

  const setTabHandler = useCallback(
    (tab: string, handler: (tabId: string) => void) => {
      setActiveTab(tab);
      setTabHandlerState(() => handler);
    },
    []
  );

  const clearTabHandler = useCallback(() => {
    setTabHandlerState(undefined);
  }, []);

  return (
    <AdminHeaderContext.Provider
      value={{
        config,
        activeTab,
        onTabChange: tabHandler,
        setTabHandler,
        clearTabHandler,
      }}
    >
      {children}
    </AdminHeaderContext.Provider>
  );
}

export function useAdminHeader() {
  const ctx = useContext(AdminHeaderContext);
  if (!ctx) {
    throw new Error("useAdminHeader must be used within AdminHeaderProvider");
  }
  return ctx;
}
