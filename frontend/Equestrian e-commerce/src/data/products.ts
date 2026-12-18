export interface ProductColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface ProductSizeOption {
  label: "XS" | "S" | "M" | "L" | "XL";
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  regularPrice?: number;
  rating: number;
  badge: "New" | "Trending" | "Sale" | null;
  category: "Horse Equipment" | "Rider Gear" | "Horse Care" | "Riding Apparel";
  productType: "Helmets" | "Footwear" | "Gloves" | "Accessories";
  gender: "Men" | "Women";
  image: string;
  images: string[];
  stock: number;
  colors: ProductColorOption[];
  sizes: ProductSizeOption[];
  defaultColor: string;
  defaultSize: ProductSizeOption["label"];
  sku?: string;
  brand?: string;
  tags?: string[];
  salesCount?: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "equinavia-crown-mips-helmet",
    name: "Equinavia Crown Mips Helmet",
    shortDescription: "Equinavia Crown Mips Riding Helmet",
    description:
      "Featuring Mips® technology, this helmet includes a low-friction layer inside to reduce rotational force during impacts. The sleek design boasts a shiny frame, breathable ventilation channels, and a moisture-wicking liner for a snug fit.",
    price: 95.5,
    rating: 5,
    badge: "New",
    category: "Rider Gear",
    productType: "Helmets",
    gender: "Women",
    image: "/prod-png.png",
    images: ["/prod-img.jpg", "/prod-png.png", "/categ2.jpg"],
    stock: 12,
    colors: [
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
      { id: "sage-green", name: "Forest Green", hex: "#14532d" },
      { id: "slate", name: "Slate Gray", hex: "#64748b" },
    ],
    sizes: [
      { label: "XS", stock: 4 },
      { label: "S", stock: 0 },
      { label: "M", stock: 3 },
      { label: "L", stock: 3 },
      { label: "XL", stock: 2 },
    ],
    defaultColor: "Dark Navy",
    defaultSize: "XS",
  },
  {
    id: "2",
    slug: "classic-gold-crest-helmet",
    name: "Classic Gold Crest Helmet",
    shortDescription: "Competition-grade ventilated riding helmet",
    description:
      "Engineered for show jumping and dressage, combining an impact-resistant polycarbonate shell with subtle gold trim and quick-dial size adjustment.",
    price: 120.0,
    rating: 4,
    badge: "New",
    category: "Rider Gear",
    productType: "Helmets",
    gender: "Men",
    image: "/prod-img.jpg",
    images: ["/prod-img.jpg", "/prod-png.png", "/banerShop.jpg"],
    stock: 8,
    colors: [
      { id: "gold-amber", name: "Warm Gold", hex: "#fbbf24" },
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 2 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Warm Gold",
    defaultSize: "M",
  },
  {
    id: "3",
    slug: "sport-grip-riding-gloves",
    name: "Sport Grip Riding Gloves",
    shortDescription: "All-weather reinforced rein grip gloves",
    description:
      "Lightweight technical riding gloves crafted with breathable stretch mesh and synthetic suede palms for sensitive rein contact in wet or dry conditions.",
    price: 45.0,
    rating: 5,
    badge: "Sale",
    category: "Rider Gear",
    productType: "Gloves",
    gender: "Women",
    image: "/review3.jpg",
    images: ["/review3.jpg", "/prod-png.png", "/categ2.jpg"],
    stock: 15,
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#374151" },
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
    ],
    sizes: [
      { label: "XS", stock: 3 },
      { label: "S", stock: 5 },
      { label: "M", stock: 4 },
      { label: "L", stock: 3 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Charcoal",
    defaultSize: "S",
  },
  {
    id: "4",
    slug: "elite-leather-tall-boots",
    name: "Elite Leather Tall Boots",
    shortDescription: "Full-grain dressage & jumping field boots",
    description:
      "Handcrafted from supple European calfskin with an elastic back gusset, shock-absorbing sole, and contoured ankle support for effortless leg position.",
    price: 250.0,
    rating: 5,
    badge: "Trending",
    category: "Rider Gear",
    productType: "Footwear",
    gender: "Men",
    image: "/banerShop.jpg",
    images: ["/banerShop.jpg", "/categ2.jpg", "/prod-img.jpg"],
    stock: 6,
    colors: [
      { id: "espresso", name: "Espresso Brown", hex: "#78350f" },
      { id: "charcoal", name: "Black", hex: "#374151" },
    ],
    sizes: [
      { label: "XS", stock: 0 },
      { label: "S", stock: 1 },
      { label: "M", stock: 2 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 1 },
    ],
    defaultColor: "Espresso Brown",
    defaultSize: "L",
  },
  {
    id: "5",
    slug: "alpine-turnout-blanket",
    name: "Alpine Turnout Blanket",
    shortDescription: "Waterproof 1200D breathable horse rug",
    description:
      "Built for cold mountain pastures with a 1200-denier ripstop waterproof outer shell, shoulder gussets for unrestricted movement, and secure cross-surcingles.",
    price: 145.0,
    rating: 5,
    badge: "Trending",
    category: "Horse Equipment",
    productType: "Accessories",
    gender: "Women",
    image: "/review2.jpg",
    images: ["/review2.jpg", "/categ4.jpg", "/categ1.jpg"],
    stock: 9,
    colors: [
      { id: "forest", name: "Forest Green", hex: "#14532d" },
      { id: "royal-blue", name: "Royal Blue", hex: "#4f6ef2" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 2 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 1 },
    ],
    defaultColor: "Forest Green",
    defaultSize: "M",
  },
  {
    id: "6",
    slug: "aero-safety-helmet-blue",
    name: "Aero Safety Helmet Blue",
    shortDescription: "Ultra-lightweight everyday schooling helmet",
    description:
      "Designed for daily training with oversized airflow vents, washable comfort padding, and certified multi-directional impact protection.",
    price: 85.0,
    rating: 4,
    badge: "Sale",
    category: "Rider Gear",
    productType: "Helmets",
    gender: "Men",
    image: "/prod-png.png",
    images: ["/prod-png.png", "/prod-img.jpg", "/categ2.jpg"],
    stock: 10,
    colors: [
      { id: "royal-blue", name: "Royal Blue", hex: "#4f6ef2" },
      { id: "silver", name: "Ice Silver", hex: "#cbd5e1" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 3 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Royal Blue",
    defaultSize: "XS",
  },
  {
    id: "7",
    slug: "heritage-leather-bridle",
    name: "Heritage Leather Bridle",
    shortDescription: "Anatomical padded snaffle bridle",
    description:
      "Crafted from vegetable-tanned bridle leather with a contoured monocrown headpiece to relieve poll pressure and stainless steel fittings.",
    price: 165.0,
    rating: 5,
    badge: "New",
    category: "Horse Equipment",
    productType: "Accessories",
    gender: "Women",
    image: "/review1.jpg",
    images: ["/review1.jpg", "/categ1.jpg", "/hero.jpg"],
    stock: 7,
    colors: [
      { id: "espresso", name: "Chestnut", hex: "#78350f" },
      { id: "dark-navy", name: "Dark Havana", hex: "#1e293b" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 2 },
      { label: "M", stock: 2 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Chestnut",
    defaultSize: "M",
  },
  {
    id: "8",
    slug: "western-tooled-leather-saddle",
    name: "Western Tooled Leather Saddle",
    shortDescription: "Hand-tooled ranch & trail leather saddle",
    description:
      "Built on a balanced tree with hand-stamped floral tooling, deep suede seat, and fleece-lined skirts for all-day rider and horse comfort.",
    price: 480.0,
    rating: 5,
    badge: "Trending",
    category: "Horse Equipment",
    productType: "Accessories",
    gender: "Men",
    image: "/categ1.jpg",
    images: ["/categ1.jpg", "/review1.jpg", "/hero.jpg"],
    stock: 4,
    colors: [
      { id: "espresso", name: "Saddle Brown", hex: "#78350f" },
      { id: "ochre", name: "Tan Ochre", hex: "#ca8a04" },
    ],
    sizes: [
      { label: "XS", stock: 0 },
      { label: "S", stock: 1 },
      { label: "M", stock: 2 },
      { label: "L", stock: 1 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Saddle Brown",
    defaultSize: "M",
  },
  {
    id: "9",
    slug: "arena-show-jacket",
    name: "Arena Show Jacket",
    shortDescription: "Tailored 4-way stretch competition coat",
    description:
      "Wrinkle-resistant, breathable technical fabric cut for maximum shoulder freedom over jumps with hidden zip closure and crisp collar detailing.",
    price: 185.0,
    rating: 5,
    badge: "New",
    category: "Riding Apparel",
    productType: "Accessories",
    gender: "Women",
    image: "/categ2.jpg",
    images: ["/categ2.jpg", "/categ4.jpg", "/hero.jpg"],
    stock: 10,
    colors: [
      { id: "dark-navy", name: "Midnight Navy", hex: "#1e293b" },
      { id: "charcoal", name: "Charcoal", hex: "#374151" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 3 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Midnight Navy",
    defaultSize: "S",
  },
  {
    id: "10",
    slug: "natural-bristle-grooming-brush",
    name: "Natural Bristle Grooming Brush",
    shortDescription: "Beechwood body brush with leather strap",
    description:
      "Soft, dense natural bristles lift dust and distribute natural coat oils for a deep show-ring shine while remaining gentle on sensitive skin.",
    price: 32.0,
    rating: 5,
    badge: "Sale",
    category: "Horse Care",
    productType: "Accessories",
    gender: "Women",
    image: "/categ3.jpg",
    images: ["/categ3.jpg", "/review1.jpg", "/review2.jpg"],
    stock: 18,
    colors: [
      { id: "ochre", name: "Natural Oak", hex: "#ca8a04" },
      { id: "espresso", name: "Dark Walnut", hex: "#78350f" },
    ],
    sizes: [
      { label: "XS", stock: 4 },
      { label: "S", stock: 4 },
      { label: "M", stock: 5 },
      { label: "L", stock: 3 },
      { label: "XL", stock: 2 },
    ],
    defaultColor: "Natural Oak",
    defaultSize: "M",
  },
  {
    id: "11",
    slug: "quilted-dressage-saddle-pad",
    name: "Quilted Dressage Saddle Pad",
    shortDescription: "Contoured moisture-wicking pad & wraps set",
    description:
      "High-wither clearance and breathable bamboo-blend lining keep your horse cool under saddle, paired with matching brushed fleece polo wraps.",
    price: 78.0,
    rating: 5,
    badge: "New",
    category: "Horse Equipment",
    productType: "Accessories",
    gender: "Women",
    image: "/categ4.jpg",
    images: ["/categ4.jpg", "/promo-sale.jpg", "/review2.jpg"],
    stock: 11,
    colors: [
      { id: "royal-blue", name: "Royal Blue", hex: "#4f6ef2" },
      { id: "slate", name: "Slate Gray", hex: "#64748b" },
      { id: "silver", name: "Pearl White", hex: "#cbd5e1" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 3 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 1 },
    ],
    defaultColor: "Royal Blue",
    defaultSize: "M",
  },
  {
    id: "12",
    slug: "pro-jump-tendon-boots",
    name: "Pro Jump Tendon Boots",
    shortDescription: "Impact-shielded open-front jumping boots",
    description:
      "Anatomically molded TPU strike plate with perforated neoprene lining and dual elastic quick-release straps for reliable tendon protection.",
    price: 89.0,
    rating: 4,
    badge: "Sale",
    category: "Horse Equipment",
    productType: "Footwear",
    gender: "Men",
    image: "/promo-sale.jpg",
    images: ["/promo-sale.jpg", "/promo-trending.jpg", "/prod-png.png"],
    stock: 9,
    colors: [
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
      { id: "royal-blue", name: "Royal Blue", hex: "#4f6ef2" },
      { id: "orange", name: "Flame Orange", hex: "#f97316" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 2 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 1 },
    ],
    defaultColor: "Dark Navy",
    defaultSize: "M",
  },
  {
    id: "13",
    slug: "thermal-paddock-chelsea-boots",
    name: "Thermal Paddock Chelsea Boots",
    shortDescription: "Waterproof insulated barn & stirrup boots",
    description:
      "Oil-resistant tread, steel shank arch support, and cozy thermal lining built for long winter mornings in the stable and saddle.",
    price: 135.0,
    rating: 5,
    badge: "Trending",
    category: "Rider Gear",
    productType: "Footwear",
    gender: "Women",
    image: "/promo-trending.jpg",
    images: ["/promo-trending.jpg", "/banerShop.jpg", "/prod-img.jpg"],
    stock: 8,
    colors: [
      { id: "charcoal", name: "Charcoal Black", hex: "#374151" },
      { id: "espresso", name: "Chestnut Brown", hex: "#78350f" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 2 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Charcoal Black",
    defaultSize: "S",
  },
  {
    id: "14",
    slug: "winter-thermal-riding-gloves",
    name: "Winter Thermal Riding Gloves",
    shortDescription: "Fleece-lined windproof winter gloves",
    description:
      "Thinsulate™ warmth without bulk, articulated fingers, and touchscreen-compatible fingertips so you stay connected at the barn.",
    price: 54.0,
    rating: 4,
    badge: "New",
    category: "Riding Apparel",
    productType: "Gloves",
    gender: "Men",
    image: "/review3.jpg",
    images: ["/review3.jpg", "/categ2.jpg", "/prod-png.png"],
    stock: 14,
    colors: [
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
      { id: "charcoal", name: "Charcoal", hex: "#374151" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 3 },
      { label: "M", stock: 4 },
      { label: "L", stock: 3 },
      { label: "XL", stock: 2 },
    ],
    defaultColor: "Dark Navy",
    defaultSize: "M",
  },
  {
    id: "15",
    slug: "performance-silicone-breeches",
    name: "Performance Silicone Breeches",
    shortDescription: "Full-seat silicone grip riding breeches",
    description:
      "Supportive high-waist compression knit with a subtle silicone full-seat pattern, deep phone pockets, and sock-style ankle cuffs.",
    price: 112.0,
    rating: 5,
    badge: "New",
    category: "Riding Apparel",
    productType: "Accessories",
    gender: "Women",
    image: "/hero.jpg",
    images: ["/hero.jpg", "/categ4.jpg", "/categ2.jpg"],
    stock: 10,
    colors: [
      { id: "silver", name: "Stone White", hex: "#cbd5e1" },
      { id: "dark-navy", name: "Dark Navy", hex: "#1e293b" },
      { id: "slate", name: "Slate Gray", hex: "#64748b" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 3 },
      { label: "M", stock: 3 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    defaultColor: "Stone White",
    defaultSize: "S",
  },
];

/**
 * Looks up a product in the master catalog by either its unique slug or id.
 */
export function getProductByIdOrSlug(identifier: string): Product | undefined {
  return PRODUCTS.find(
    (product) => product.slug === identifier || product.id === identifier
  );
}

/**
 * Resolves the available stock for a product and optional selected size.
 */
export function getAvailableStock(product: Product, sizeLabel?: string): number {
  if (sizeLabel) {
    const matchedSize = product.sizes.find((s) => s.label === sizeLabel);
    if (matchedSize) {
      return Math.min(product.stock, matchedSize.stock);
    }
  }
  return product.stock;
}
