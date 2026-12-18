import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const ORDERS_STORAGE_KEY = "equestrian_orders_v1";

export type OrderStatus = "Delivered" | "Pending" | "Canceled";

export interface OrderLineItem {
  productId: string;
  productName: string;
  productImage: string;
  size: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  cardLast4?: string;
  shippingMethod: string;
  status: OrderStatus;
  note: string;
  items: OrderLineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  isRead?: boolean;
}

interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  shippingMethod: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  deliveryCost: number;
}

interface OrdersContextValue {
  orders: OrderRecord[];
  getOrderById: (orderId: string) => OrderRecord | undefined;
  createOrder: (input: CreateOrderInput) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  bulkUpdateOrderStatus: (orderIds: string[], status: OrderStatus) => void;
  updateOrderNote: (orderId: string, note: string) => void;
  markAllNotificationsRead: () => void;
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "6743",
    date: "Feb 16, 2026",
    customerName: "Jane Cooper",
    customerEmail: "janecooper@gmail.com",
    customerPhone: "+1 (900) 231-1212",
    shippingAddress: "Santa Ana, Illinois 85342, 2345 Westheimer Rd. Block 9A",
    paymentMethod: "PayPal",
    cardLast4: "6557",
    shippingMethod: "Next Express",
    status: "Pending",
    note: "",
    items: [
      {
        productId: "1",
        productName: "Equinavia Crown Mips Helmet",
        productImage: "/prod-png.png",
        size: "M",
        quantity: 2,
        unitPrice: 95.5,
        total: 191.0,
      },
      {
        productId: "4",
        productName: "Elite Leather Tall Boots",
        productImage: "/banerShop.jpg",
        size: "L",
        quantity: 1,
        unitPrice: 250.0,
        total: 250.0,
      },
    ],
    subtotal: 441.0,
    tax: 88.2,
    discount: 0,
    total: 529.2,
    isRead: false,
  },
  {
    id: "25426",
    date: "Feb 15, 2026",
    customerName: "Leo Gouse",
    customerEmail: "leo.gouse@mail.com",
    customerPhone: "+1 (234) 567-891",
    shippingAddress: "742 Meadowbrook Ln, Lexington, KY 40502",
    paymentMethod: "Credit Card",
    cardLast4: "4242",
    shippingMethod: "Standard Delivery",
    status: "Delivered",
    note: "Leave package at stable office.",
    items: [
      {
        productId: "5",
        productName: "Alpine Turnout Blanket",
        productImage: "/review2.jpg",
        size: "M",
        quantity: 1,
        unitPrice: 145.0,
        total: 145.0,
      },
    ],
    subtotal: 145.0,
    tax: 29.0,
    discount: 0,
    total: 174.0,
    isRead: false,
  },
  {
    id: "25425",
    date: "Feb 14, 2026",
    customerName: "Jaxson Korsgaard",
    customerEmail: "jaxson@mail.com",
    customerPhone: "+1 (555) 839-2211",
    shippingAddress: "198 Derby Ave, Louisville, KY 40208",
    paymentMethod: "PayPal",
    shippingMethod: "Standard Delivery",
    status: "Canceled",
    note: "Customer requested size exchange.",
    items: [
      {
        productId: "2",
        productName: "Classic Gold Crest Helmet",
        productImage: "/prod-img.jpg",
        size: "M",
        quantity: 1,
        unitPrice: 120.0,
        total: 120.0,
      },
    ],
    subtotal: 120.0,
    tax: 24.0,
    discount: 0,
    total: 144.0,
    isRead: false,
  },
  {
    id: "25424",
    date: "Feb 12, 2026",
    customerName: "Talan Botosh",
    customerEmail: "talan@mail.com",
    customerPhone: "+1 (555) 390-8812",
    shippingAddress: "412 Bridle Path, Ocala, FL 34471",
    paymentMethod: "Bank Transfer",
    shippingMethod: "Standard Delivery",
    status: "Delivered",
    note: "",
    items: [
      {
        productId: "7",
        productName: "Heritage Leather Bridle",
        productImage: "/review1.jpg",
        size: "M",
        quantity: 1,
        unitPrice: 165.0,
        total: 165.0,
      },
    ],
    subtotal: 165.0,
    tax: 33.0,
    discount: 0,
    total: 198.0,
    isRead: true,
  },
  {
    id: "25423",
    date: "Feb 10, 2026",
    customerName: "Ryan Philips",
    customerEmail: "ryan.p@mail.com",
    customerPhone: "+1 (555) 774-1039",
    shippingAddress: "880 Equestrian Way, Wellington, FL 33414",
    paymentMethod: "Credit Card",
    cardLast4: "8819",
    shippingMethod: "Collect in store",
    status: "Pending",
    note: "",
    items: [
      {
        productId: "9",
        productName: "Arena Show Jacket",
        productImage: "/categ2.jpg",
        size: "S",
        quantity: 1,
        unitPrice: 185.0,
        total: 185.0,
      },
    ],
    subtotal: 185.0,
    tax: 37.0,
    discount: 0,
    total: 222.0,
    isRead: true,
  },
  {
    id: "25422",
    date: "Feb 08, 2026",
    customerName: "Emerson Baptista",
    customerEmail: "emerson@mail.com",
    customerPhone: "+1 (555) 294-7710",
    shippingAddress: "305 Saddle Creek Rd, Austin, TX 78746",
    paymentMethod: "PayPal",
    shippingMethod: "Standard Delivery",
    status: "Delivered",
    note: "",
    items: [
      {
        productId: "11",
        productName: "Quilted Dressage Saddle Pad",
        productImage: "/categ4.jpg",
        size: "M",
        quantity: 2,
        unitPrice: 78.0,
        total: 156.0,
      },
    ],
    subtotal: 156.0,
    tax: 31.2,
    discount: 0,
    total: 187.2,
    isRead: true,
  },
  {
    id: "25421",
    date: "Feb 05, 2026",
    customerName: "Bessie Cooper",
    customerEmail: "bessie@mail.com",
    customerPhone: "+1 (555) 612-0045",
    shippingAddress: "900 Paddock Ct, Middleburg, VA 20117",
    paymentMethod: "Credit Card",
    cardLast4: "1190",
    shippingMethod: "Standard Delivery",
    status: "Delivered",
    note: "",
    items: [
      {
        productId: "8",
        productName: "Western Tooled Leather Saddle",
        productImage: "/categ1.jpg",
        size: "M",
        quantity: 1,
        unitPrice: 480.0,
        total: 480.0,
      },
    ],
    subtotal: 480.0,
    tax: 96.0,
    discount: 0,
    total: 576.0,
    isRead: true,
  },
];

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

function loadInitialOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_ORDERS;
    return parsed as OrderRecord[];
  } catch {
    return INITIAL_ORDERS;
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<OrderRecord[]>(loadInitialOrders);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const getOrderById = (orderId: string) =>
    orders.find((order) => order.id === orderId);

  const createOrder = (input: CreateOrderInput): OrderRecord => {
    const tax = Number((input.subtotal * 0.1).toFixed(2));
    const total = Number(
      Math.max(0, input.subtotal + input.deliveryCost - input.discount).toFixed(2)
    );
    const newOrder: OrderRecord = {
      id: `${Math.floor(25500 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone || "+1 (234) 567-890",
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      shippingMethod: input.shippingMethod,
      status: "Pending",
      note: "",
      items: input.items,
      subtotal: input.subtotal,
      tax,
      discount: input.discount,
      total,
      isRead: false,
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const bulkUpdateOrderStatus = (orderIds: string[], status: OrderStatus) => {
    const idSet = new Set(orderIds);
    setOrders((prev) =>
      prev.map((order) => (idSet.has(order.id) ? { ...order, status } : order))
    );
  };

  const updateOrderNote = (orderId: string, note: string) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, note } : order))
    );
  };

  const markAllNotificationsRead = () => {
    setOrders((prev) => prev.map((order) => ({ ...order, isRead: true })));
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        getOrderById,
        createOrder,
        updateOrderStatus,
        bulkUpdateOrderStatus,
        updateOrderNote,
        markAllNotificationsRead,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return ctx;
}
