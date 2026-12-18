import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  PRODUCTS as INITIAL_PRODUCTS,
  type Product,
  type ProductColorOption,
  type ProductSizeOption,
} from "../data/products";

const PRODUCTS_STORAGE_KEY = "equestrian_products_v1";

export interface ProductUpsertInput {
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  regularPrice?: number;
  badge: Product["badge"];
  category: Product["category"];
  productType: Product["productType"];
  gender: Product["gender"];
  image: string;
  images: string[];
  stock: number;
  sku?: string;
  brand?: string;
  tags?: string[];
}

interface ProductsContextValue {
  products: Product[];
  getProductByIdOrSlug: (identifier: string) => Product | undefined;
  addProduct: (input: ProductUpsertInput) => Product;
  updateProduct: (id: string, input: Partial<ProductUpsertInput>) => Product | undefined;
  deleteProduct: (id: string) => void;
  recordSale: (items: { productId: string; size: string; quantity: number }[]) => void;
}

const ProductsContext = createContext<ProductsContextValue | undefined>(undefined);

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `product-${Date.now()}`
  );
}

function buildDefaultSizes(totalStock: number): ProductSizeOption[] {
  const safeStock = Math.max(0, Math.floor(totalStock));
  if (safeStock === 0) {
    return [
      { label: "XS", stock: 0 },
      { label: "S", stock: 0 },
      { label: "M", stock: 0 },
      { label: "L", stock: 0 },
      { label: "XL", stock: 0 },
    ];
  }
  const perSize = Math.max(1, Math.ceil(safeStock / 3));
  return [
    { label: "XS", stock: Math.min(safeStock, perSize) },
    { label: "S", stock: Math.min(safeStock, perSize) },
    { label: "M", stock: safeStock },
    { label: "L", stock: Math.min(safeStock, perSize) },
    { label: "XL", stock: Math.min(safeStock, Math.max(1, Math.floor(safeStock / 2))) },
  ];
}

const DEFAULT_COLORS: ProductColorOption[] = [
  { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
  { id: "royal-blue", name: "Royal Blue", hex: "#4f6ef2" },
];

function hydrateInitialProducts(): Product[] {
  const seeded = INITIAL_PRODUCTS.map((product, index) => ({
    ...product,
    regularPrice: product.regularPrice ?? Number((product.price * 1.15).toFixed(2)),
    sku: product.sku ?? `EQ-${1000 + index * 17}`,
    brand: product.brand ?? "Equinavia",
    tags: product.tags ?? [product.category, product.productType, product.gender],
    salesCount: product.salesCount ?? Math.max(120, 999 - index * 58),
  }));

  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return seeded;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seeded;
    return parsed as Product[];
  } catch {
    return seeded;
  }
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(hydrateInitialProducts);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === PRODUCTS_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setProducts(parsed);
        } catch {
          // Ignore malformed storage data
        }
      }
    };
    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, []);

  const getProductByIdOrSlug = (identifier: string): Product | undefined => {
    return products.find(
      (product) => product.slug === identifier || product.id === identifier
    );
  };

  const addProduct = (input: ProductUpsertInput): Product => {
    const id = `prod-${Date.now()}`;
    const baseSlug = slugify(input.name);
    const slugExists = products.some((p) => p.slug === baseSlug);
    const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const cleanImages = input.images.length > 0 ? input.images : [input.image || "/prod-png.png"];
    const mainImage = input.image || cleanImages[0];

    const newProduct: Product = {
      id,
      slug,
      name: input.name.trim(),
      shortDescription: input.shortDescription.trim() || input.name.trim(),
      description: input.description.trim(),
      price: Number(input.price),
      regularPrice: input.regularPrice ? Number(input.regularPrice) : Number(input.price),
      rating: 5,
      badge: input.badge,
      category: input.category,
      productType: input.productType,
      gender: input.gender,
      image: mainImage,
      images: cleanImages,
      stock: Math.max(0, Math.floor(input.stock)),
      colors: DEFAULT_COLORS,
      sizes: buildDefaultSizes(input.stock),
      defaultColor: DEFAULT_COLORS[0].name,
      defaultSize: "M",
      sku: input.sku?.trim() || `EQ-${Math.floor(1000 + Math.random() * 9000)}`,
      brand: input.brand?.trim() || "Equinavia",
      tags: input.tags && input.tags.length > 0 ? input.tags : [input.category, input.productType],
      salesCount: 0,
    };

    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (
    id: string,
    input: Partial<ProductUpsertInput>
  ): Product | undefined => {
    let updatedItem: Product | undefined;

    setProducts((prev) =>
      prev.map((product) => {
        if (product.id !== id) return product;

        const nextStock =
          input.stock !== undefined ? Math.max(0, Math.floor(input.stock)) : product.stock;
        const nextSizes =
          input.stock !== undefined && input.stock !== product.stock
            ? buildDefaultSizes(nextStock)
            : product.sizes;

        updatedItem = {
          ...product,
          ...input,
          name: input.name !== undefined ? input.name.trim() : product.name,
          shortDescription:
            input.shortDescription !== undefined
              ? input.shortDescription.trim()
              : product.shortDescription,
          description:
            input.description !== undefined ? input.description.trim() : product.description,
          price: input.price !== undefined ? Number(input.price) : product.price,
          regularPrice:
            input.regularPrice !== undefined
              ? Number(input.regularPrice)
              : product.regularPrice,
          stock: nextStock,
          sizes: nextSizes,
        };
        return updatedItem;
      })
    );

    return updatedItem;
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
  };

  const recordSale = (items: { productId: string; size: string; quantity: number }[]) => {
    setProducts((prev) =>
      prev.map((product) => {
        const matchingItems = items.filter((item) => item.productId === product.id);
        if (matchingItems.length === 0) return product;

        const totalPurchased = matchingItems.reduce((sum, item) => sum + item.quantity, 0);
        const nextStock = Math.max(0, product.stock - totalPurchased);
        const nextSizes = product.sizes.map((sizeOption) => {
          const soldForSize = matchingItems
            .filter((item) => item.size === sizeOption.label)
            .reduce((sum, item) => sum + item.quantity, 0);
          return soldForSize > 0
            ? { ...sizeOption, stock: Math.max(0, sizeOption.stock - soldForSize) }
            : sizeOption;
        });

        return {
          ...product,
          stock: nextStock,
          sizes: nextSizes,
          salesCount: (product.salesCount ?? 0) + totalPurchased,
        };
      })
    );
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        getProductByIdOrSlug,
        addProduct,
        updateProduct,
        deleteProduct,
        recordSale,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return ctx;
}
