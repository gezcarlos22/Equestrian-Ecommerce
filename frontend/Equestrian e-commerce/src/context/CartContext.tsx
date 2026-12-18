import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getAvailableStock, type Product } from "../data/products";
import { useProducts } from "./ProductsContext";

const CART_STORAGE_KEY = "equestrian_cart_v1";
const FAVORITES_STORAGE_KEY = "equestrian_favorites_v1";
const PROMO_STORAGE_KEY = "equestrian_promo_v1";

const PROMO_CODES: Record<string, number> = {
  CLUB15: 0.15,
  EQUUS10: 0.1,
};

/**
 * Minimal persistent reference stored in localStorage.
 * Product details (price, name, image, stock) are always resolved live from ProductsContext.
 */
export interface CartItemRef {
  productId: string;
  quantity: number;
  size: string;
  color: string;
}

export interface CartItemDetailed extends CartItemRef {
  product: Product;
  availableStock: number;
  lineTotal: number;
}

export interface CartActionResult {
  ok: boolean;
  added?: number;
  message?: string;
}

interface CartContextValue {
  items: CartItemDetailed[];
  totalItems: number;
  subtotal: number;
  deliveryCost: number;
  promoCode: string;
  discountRate: number;
  discountAmount: number;
  total: number;
  favorites: string[];
  addToCart: (
    productId: string,
    quantity?: number,
    variant?: { size?: string; color?: string }
  ) => CartActionResult;
  updateQuantity: (
    productId: string,
    size: string,
    color: string,
    newQuantity: number
  ) => CartActionResult;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  getCartQuantity: (productId: string, size?: string, color?: string) => number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  applyPromoCode: (code: string) => CartActionResult;
  removePromoCode: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function resolveDefaultSize(product: Product): string {
  const defaultOption = product.sizes.find((s) => s.label === product.defaultSize && s.stock > 0);
  if (defaultOption) return defaultOption.label;
  const firstInStock = product.sizes.find((s) => s.stock > 0);
  return firstInStock?.label ?? product.defaultSize;
}

function loadInitialCartRefs(): CartItemRef[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (entry): entry is CartItemRef =>
        Boolean(entry) &&
        typeof entry.productId === "string" &&
        typeof entry.quantity === "number" &&
        entry.quantity > 0 &&
        typeof entry.size === "string" &&
        typeof entry.color === "string"
    );
  } catch {
    return [];
  }
}

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

function loadInitialPromo(): string {
  try {
    const raw = localStorage.getItem(PROMO_STORAGE_KEY);
    if (!raw) return "";
    const normalized = raw.trim().toUpperCase();
    return PROMO_CODES[normalized] ? normalized : "";
  } catch {
    return "";
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useProducts();
  const [cartRefs, setCartRefs] = useState<CartItemRef[]>(loadInitialCartRefs);
  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [promoCode, setPromoCode] = useState<string>(loadInitialPromo);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartRefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartRefs]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      if (promoCode) {
        localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [promoCode]);

  const items = useMemo<CartItemDetailed[]>(() => {
    return cartRefs.reduce<CartItemDetailed[]>((acc, ref) => {
      const product = products.find((p) => p.id === ref.productId);
      if (!product) return acc;
      const availableStock = getAvailableStock(product, ref.size);
      const quantity = Math.min(ref.quantity, availableStock);
      if (quantity <= 0) return acc;

      acc.push({
        ...ref,
        quantity,
        product,
        availableStock,
        lineTotal: product.price * quantity,
      });
      return acc;
    }, []);
  }, [cartRefs, products]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.lineTotal, 0),
    [items]
  );

  const deliveryCost = useMemo(() => {
    if (items.length === 0) return 0;
    return subtotal >= 100 ? 0 : 9.99;
  }, [items.length, subtotal]);

  const discountRate = promoCode ? (PROMO_CODES[promoCode] ?? 0) : 0;
  const discountAmount = subtotal * discountRate;
  const total = Math.max(0, subtotal + deliveryCost - discountAmount);

  const getCartQuantity = (productId: string, size?: string, color?: string): number => {
    return cartRefs
      .filter(
        (item) =>
          item.productId === productId &&
          (size === undefined || item.size === size) &&
          (color === undefined || item.color === color)
      )
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const addToCart = (
    productId: string,
    quantity = 1,
    variant?: { size?: string; color?: string }
  ): CartActionResult => {
    const product = products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, added: 0, message: "Product not found in catalog." };
    }

    const normalizedQty = Math.floor(quantity);
    if (normalizedQty <= 0) {
      return { ok: false, added: 0, message: "Quantity must be at least 1." };
    }

    const size = variant?.size ?? resolveDefaultSize(product);
    const color = variant?.color ?? product.defaultColor;
    const variantMaxStock = getAvailableStock(product, size);

    if (variantMaxStock <= 0 || product.stock <= 0) {
      return { ok: false, added: 0, message: "Selected variant is out of stock." };
    }

    const existingVariantQty = getCartQuantity(product.id, size, color);
    const totalProductQty = getCartQuantity(product.id);
    const remainingAllowed = Math.min(
      variantMaxStock - existingVariantQty,
      product.stock - totalProductQty
    );

    if (remainingAllowed <= 0) {
      return {
        ok: false,
        added: 0,
        message: `Maximum stock reached (${variantMaxStock} available for size ${size}).`,
      };
    }

    if (normalizedQty > remainingAllowed) {
      return {
        ok: false,
        added: 0,
        message: `Only ${remainingAllowed} more unit(s) available in stock.`,
      };
    }

    setCartRefs((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id && item.size === size && item.color === color
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + normalizedQty }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: normalizedQty, size, color }];
    });

    return { ok: true, added: normalizedQty };
  };

  const updateQuantity = (
    productId: string,
    size: string,
    color: string,
    newQuantity: number
  ): CartActionResult => {
    const product = products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, message: "Product not found." };
    }

    const targetQty = Math.floor(newQuantity);
    if (targetQty <= 0) {
      removeFromCart(productId, size, color);
      return { ok: true };
    }

    const variantMaxStock = getAvailableStock(product, size);
    const otherVariantsQty = cartRefs
      .filter(
        (item) =>
          item.productId === productId && !(item.size === size && item.color === color)
      )
      .reduce((sum, item) => sum + item.quantity, 0);
    const maxAllowed = Math.min(variantMaxStock, product.stock - otherVariantsQty);

    if (targetQty > maxAllowed) {
      return {
        ok: false,
        message: `Only ${maxAllowed} unit(s) available in stock for size ${size}.`,
      };
    }

    setCartRefs((prev) =>
      prev.map((item) =>
        item.productId === productId && item.size === size && item.color === color
          ? { ...item, quantity: targetQty }
          : item
      )
    );

    return { ok: true };
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCartRefs((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.color === color)
      )
    );
  };

  const clearCart = () => {
    setCartRefs([]);
    setPromoCode("");
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const toggleFavorite = (productId: string) => {
    if (!products.some((p) => p.id === productId)) return;
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const applyPromoCode = (code: string): CartActionResult => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: "Please enter a promo code." };
    }
    if (!PROMO_CODES[normalized]) {
      return {
        ok: false,
        message: 'Invalid code. Try "CLUB15" (15% off) or "EQUUS10" (10% off).',
      };
    }
    setPromoCode(normalized);
    return {
      ok: true,
      message: `Code "${normalized}" applied (${Math.round(PROMO_CODES[normalized] * 100)}% off).`,
    };
  };

  const removePromoCode = () => setPromoCode("");

  const value: CartContextValue = {
    items,
    totalItems,
    subtotal,
    deliveryCost,
    promoCode,
    discountRate,
    discountAmount,
    total,
    favorites,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartQuantity,
    isFavorite,
    toggleFavorite,
    applyPromoCode,
    removePromoCode,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
