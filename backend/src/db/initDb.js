// initDb.js — ES Modules
import pool from '../config/db.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD
  || (process.env.NODE_ENV === 'production' ? '' : 'admin123');

if (!seedAdminPassword) {
  throw new Error('SEED_ADMIN_PASSWORD must be set before initializing a production database.');
}

function hashPassword(plain) {
  return bcrypt.hash(plain, 12);
}

// ── SEED DATA ────────────────────────────────────────────────

const USERS = [
  {
    role: 'admin', first_name: 'Admin', last_name: 'Manager',
    email: 'admin@equestrian.com', password: seedAdminPassword,
    phone: '+1 (234) 567-890', address: '1240 Saddlebrook Rd',
    city: 'Lexington', postal_code: '40502', country: 'United States',
  },
  {
    role: 'client', first_name: 'Sofia', last_name: 'Mendoza',
    email: 'demo@equestrian.com', password: 'demo123',
    phone: '+1 (234) 567-890', address: '1240 Saddlebrook Rd',
    city: 'Lexington', postal_code: '40502', country: 'United States',
  },
];

const PRODUCTS = [
  {
    slug: 'equinavia-crown-mips-helmet', name: 'Equinavia Crown Mips Helmet',
    short_description: 'Equinavia Crown Mips Riding Helmet',
    description: 'Featuring Mips® technology, this helmet includes a low-friction layer inside to reduce rotational force during impacts.',
    price: 95.50, regular_price: 109.83, badge: 'New',
    category: 'Rider Gear', product_type: 'Helmets', gender: 'Women',
    image: '/prod-png.png', images: ['/prod-img.jpg', '/prod-png.png', '/categ2.jpg'],
    sku: 'EQ-1000', brand: 'Equinavia', tags: ['Rider Gear', 'Helmets', 'Women'], sales_count: 999,
    colors: [
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: true },
      { color_key: 'sage-green', name: 'Forest Green', hex: '#14532d', is_default: false },
      { color_key: 'slate', name: 'Slate Gray', hex: '#64748b', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 4 }, { size: 'S', stock: 0 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 3 }, { size: 'XL', stock: 2 },
    ],
  },
  {
    slug: 'classic-gold-crest-helmet', name: 'Classic Gold Crest Helmet',
    short_description: 'Competition-grade ventilated riding helmet',
    description: 'Engineered for show jumping and dressage, combining an impact-resistant polycarbonate shell with subtle gold trim.',
    price: 120.00, regular_price: 138.00, badge: 'New',
    category: 'Rider Gear', product_type: 'Helmets', gender: 'Men',
    image: '/prod-img.jpg', images: ['/prod-img.jpg', '/prod-png.png', '/banerShop.jpg'],
    sku: 'EQ-1017', brand: 'Equinavia', tags: ['Rider Gear', 'Helmets', 'Men'], sales_count: 941,
    colors: [
      { color_key: 'gold-amber', name: 'Warm Gold', hex: '#fbbf24', is_default: true },
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 1 }, { size: 'S', stock: 2 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'sport-grip-riding-gloves', name: 'Sport Grip Riding Gloves',
    short_description: 'All-weather reinforced rein grip gloves',
    description: 'Lightweight technical riding gloves crafted with breathable stretch mesh and synthetic suede palms.',
    price: 45.00, regular_price: 51.75, badge: 'Sale',
    category: 'Rider Gear', product_type: 'Gloves', gender: 'Women',
    image: '/review3.jpg', images: ['/review3.jpg', '/prod-png.png', '/categ2.jpg'],
    sku: 'EQ-1034', brand: 'Equinavia', tags: ['Rider Gear', 'Gloves', 'Women'], sales_count: 883,
    colors: [
      { color_key: 'charcoal', name: 'Charcoal', hex: '#374151', is_default: true },
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 3 }, { size: 'S', stock: 5 },
      { size: 'M', stock: 4 }, { size: 'L', stock: 3 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'elite-leather-tall-boots', name: 'Elite Leather Tall Boots',
    short_description: 'Full-grain dressage & jumping field boots',
    description: 'Handcrafted from supple European calfskin with an elastic back gusset and shock-absorbing sole.',
    price: 250.00, regular_price: 287.50, badge: 'Trending',
    category: 'Rider Gear', product_type: 'Footwear', gender: 'Men',
    image: '/banerShop.jpg', images: ['/banerShop.jpg', '/categ2.jpg', '/prod-img.jpg'],
    sku: 'EQ-1051', brand: 'Equinavia', tags: ['Rider Gear', 'Footwear', 'Men'], sales_count: 825,
    colors: [
      { color_key: 'espresso', name: 'Espresso Brown', hex: '#78350f', is_default: true },
      { color_key: 'charcoal', name: 'Black', hex: '#374151', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 0 }, { size: 'S', stock: 1 },
      { size: 'M', stock: 2 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 1 },
    ],
  },
  {
    slug: 'alpine-turnout-blanket', name: 'Alpine Turnout Blanket',
    short_description: 'Waterproof 1200D breathable horse rug',
    description: 'Built for cold mountain pastures with a 1200-denier ripstop waterproof outer shell.',
    price: 145.00, regular_price: 166.75, badge: 'Trending',
    category: 'Horse Equipment', product_type: 'Accessories', gender: 'Women',
    image: '/review2.jpg', images: ['/review2.jpg', '/categ4.jpg', '/categ1.jpg'],
    sku: 'EQ-1068', brand: 'Equinavia', tags: ['Horse Equipment', 'Accessories', 'Women'], sales_count: 767,
    colors: [
      { color_key: 'forest', name: 'Forest Green', hex: '#14532d', is_default: true },
      { color_key: 'royal-blue', name: 'Royal Blue', hex: '#4f6ef2', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 1 }, { size: 'S', stock: 2 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 1 },
    ],
  },
  {
    slug: 'aero-safety-helmet-blue', name: 'Aero Safety Helmet Blue',
    short_description: 'Ultra-lightweight everyday schooling helmet',
    description: 'Designed for daily training with oversized airflow vents and washable comfort padding.',
    price: 85.00, regular_price: 97.75, badge: 'Sale',
    category: 'Rider Gear', product_type: 'Helmets', gender: 'Men',
    image: '/prod-png.png', images: ['/prod-png.png', '/prod-img.jpg', '/categ2.jpg'],
    sku: 'EQ-1085', brand: 'Equinavia', tags: ['Rider Gear', 'Helmets', 'Men'], sales_count: 709,
    colors: [
      { color_key: 'royal-blue', name: 'Royal Blue', hex: '#4f6ef2', is_default: true },
      { color_key: 'silver', name: 'Ice Silver', hex: '#cbd5e1', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 2 }, { size: 'S', stock: 3 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'heritage-leather-bridle', name: 'Heritage Leather Bridle',
    short_description: 'Anatomical padded snaffle bridle',
    description: 'Crafted from vegetable-tanned bridle leather with a contoured monocrown headpiece.',
    price: 165.00, regular_price: 189.75, badge: 'New',
    category: 'Horse Equipment', product_type: 'Accessories', gender: 'Women',
    image: '/review1.jpg', images: ['/review1.jpg', '/categ1.jpg', '/hero.jpg'],
    sku: 'EQ-1102', brand: 'Equinavia', tags: ['Horse Equipment', 'Accessories', 'Women'], sales_count: 651,
    colors: [
      { color_key: 'espresso', name: 'Chestnut', hex: '#78350f', is_default: true },
      { color_key: 'dark-navy', name: 'Dark Havana', hex: '#1e293b', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 1 }, { size: 'S', stock: 2 },
      { size: 'M', stock: 2 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'western-tooled-leather-saddle', name: 'Western Tooled Leather Saddle',
    short_description: 'Hand-tooled ranch & trail leather saddle',
    description: 'Built on a balanced tree with hand-stamped floral tooling and deep suede seat.',
    price: 480.00, regular_price: 552.00, badge: 'Trending',
    category: 'Horse Equipment', product_type: 'Accessories', gender: 'Men',
    image: '/categ1.jpg', images: ['/categ1.jpg', '/review1.jpg', '/hero.jpg'],
    sku: 'EQ-1119', brand: 'Equinavia', tags: ['Horse Equipment', 'Accessories', 'Men'], sales_count: 593,
    colors: [
      { color_key: 'espresso', name: 'Saddle Brown', hex: '#78350f', is_default: true },
      { color_key: 'ochre', name: 'Tan Ochre', hex: '#ca8a04', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 0 }, { size: 'S', stock: 1 },
      { size: 'M', stock: 2 }, { size: 'L', stock: 1 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'arena-show-jacket', name: 'Arena Show Jacket',
    short_description: 'Tailored 4-way stretch competition coat',
    description: 'Wrinkle-resistant, breathable technical fabric cut for maximum shoulder freedom over jumps.',
    price: 185.00, regular_price: 212.75, badge: 'New',
    category: 'Riding Apparel', product_type: 'Accessories', gender: 'Women',
    image: '/categ2.jpg', images: ['/categ2.jpg', '/categ4.jpg', '/hero.jpg'],
    sku: 'EQ-1136', brand: 'Equinavia', tags: ['Riding Apparel', 'Accessories', 'Women'], sales_count: 535,
    colors: [
      { color_key: 'dark-navy', name: 'Midnight Navy', hex: '#1e293b', is_default: true },
      { color_key: 'charcoal', name: 'Charcoal', hex: '#374151', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 2 }, { size: 'S', stock: 3 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'natural-bristle-grooming-brush', name: 'Natural Bristle Grooming Brush',
    short_description: 'Beechwood body brush with leather strap',
    description: 'Soft, dense natural bristles lift dust and distribute natural coat oils for a deep show-ring shine.',
    price: 32.00, regular_price: 36.80, badge: 'Sale',
    category: 'Horse Care', product_type: 'Accessories', gender: 'Women',
    image: '/categ3.jpg', images: ['/categ3.jpg', '/review1.jpg', '/review2.jpg'],
    sku: 'EQ-1153', brand: 'Equinavia', tags: ['Horse Care', 'Accessories', 'Women'], sales_count: 477,
    colors: [
      { color_key: 'ochre', name: 'Natural Oak', hex: '#ca8a04', is_default: true },
      { color_key: 'espresso', name: 'Dark Walnut', hex: '#78350f', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 4 }, { size: 'S', stock: 4 },
      { size: 'M', stock: 5 }, { size: 'L', stock: 3 }, { size: 'XL', stock: 2 },
    ],
  },
  {
    slug: 'quilted-dressage-saddle-pad', name: 'Quilted Dressage Saddle Pad',
    short_description: 'Contoured moisture-wicking pad & wraps set',
    description: 'High-wither clearance and breathable bamboo-blend lining keep your horse cool under saddle.',
    price: 78.00, regular_price: 89.70, badge: 'New',
    category: 'Horse Equipment', product_type: 'Accessories', gender: 'Women',
    image: '/categ4.jpg', images: ['/categ4.jpg', '/promo-sale.jpg', '/review2.jpg'],
    sku: 'EQ-1170', brand: 'Equinavia', tags: ['Horse Equipment', 'Accessories', 'Women'], sales_count: 419,
    colors: [
      { color_key: 'royal-blue', name: 'Royal Blue', hex: '#4f6ef2', is_default: true },
      { color_key: 'slate', name: 'Slate Gray', hex: '#64748b', is_default: false },
      { color_key: 'silver', name: 'Pearl White', hex: '#cbd5e1', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 2 }, { size: 'S', stock: 3 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 1 },
    ],
  },
  {
    slug: 'pro-jump-tendon-boots', name: 'Pro Jump Tendon Boots',
    short_description: 'Impact-shielded open-front jumping boots',
    description: 'Anatomically molded TPU strike plate with perforated neoprene lining.',
    price: 89.00, regular_price: 102.35, badge: 'Sale',
    category: 'Horse Equipment', product_type: 'Footwear', gender: 'Men',
    image: '/promo-sale.jpg', images: ['/promo-sale.jpg', '/promo-trending.jpg', '/prod-png.png'],
    sku: 'EQ-1187', brand: 'Equinavia', tags: ['Horse Equipment', 'Footwear', 'Men'], sales_count: 361,
    colors: [
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: true },
      { color_key: 'royal-blue', name: 'Royal Blue', hex: '#4f6ef2', is_default: false },
      { color_key: 'orange', name: 'Flame Orange', hex: '#f97316', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 1 }, { size: 'S', stock: 2 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 1 },
    ],
  },
  {
    slug: 'thermal-paddock-chelsea-boots', name: 'Thermal Paddock Chelsea Boots',
    short_description: 'Waterproof insulated barn & stirrup boots',
    description: 'Oil-resistant tread, steel shank arch support, and cozy thermal lining.',
    price: 135.00, regular_price: 155.25, badge: 'Trending',
    category: 'Rider Gear', product_type: 'Footwear', gender: 'Women',
    image: '/promo-trending.jpg', images: ['/promo-trending.jpg', '/banerShop.jpg', '/prod-img.jpg'],
    sku: 'EQ-1204', brand: 'Equinavia', tags: ['Rider Gear', 'Footwear', 'Women'], sales_count: 303,
    colors: [
      { color_key: 'charcoal', name: 'Charcoal Black', hex: '#374151', is_default: true },
      { color_key: 'espresso', name: 'Chestnut Brown', hex: '#78350f', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 1 }, { size: 'S', stock: 2 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
  {
    slug: 'winter-thermal-riding-gloves', name: 'Winter Thermal Riding Gloves',
    short_description: 'Fleece-lined windproof winter gloves',
    description: 'Thinsulate™ warmth without bulk, articulated fingers, and touchscreen-compatible fingertips.',
    price: 54.00, regular_price: 62.10, badge: 'New',
    category: 'Riding Apparel', product_type: 'Gloves', gender: 'Men',
    image: '/review3.jpg', images: ['/review3.jpg', '/categ2.jpg', '/prod-png.png'],
    sku: 'EQ-1221', brand: 'Equinavia', tags: ['Riding Apparel', 'Gloves', 'Men'], sales_count: 245,
    colors: [
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: true },
      { color_key: 'charcoal', name: 'Charcoal', hex: '#374151', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 2 }, { size: 'S', stock: 3 },
      { size: 'M', stock: 4 }, { size: 'L', stock: 3 }, { size: 'XL', stock: 2 },
    ],
  },
  {
    slug: 'performance-silicone-breeches', name: 'Performance Silicone Breeches',
    short_description: 'Full-seat silicone grip riding breeches',
    description: 'Supportive high-waist compression knit with a subtle silicone full-seat pattern.',
    price: 112.00, regular_price: 128.80, badge: 'New',
    category: 'Riding Apparel', product_type: 'Accessories', gender: 'Women',
    image: '/hero.jpg', images: ['/hero.jpg', '/categ4.jpg', '/categ2.jpg'],
    sku: 'EQ-1238', brand: 'Equinavia', tags: ['Riding Apparel', 'Accessories', 'Women'], sales_count: 187,
    colors: [
      { color_key: 'silver', name: 'Stone White', hex: '#cbd5e1', is_default: true },
      { color_key: 'dark-navy', name: 'Dark Navy', hex: '#1e293b', is_default: false },
      { color_key: 'slate', name: 'Slate Gray', hex: '#64748b', is_default: false },
    ],
    sizes: [
      { size: 'XS', stock: 2 }, { size: 'S', stock: 3 },
      { size: 'M', stock: 3 }, { size: 'L', stock: 2 }, { size: 'XL', stock: 0 },
    ],
  },
];

const BANNERS = [
  {
    placement: 'shop-banner', subtitle: 'Limited time only', title: 'Get 30% off',
    description: 'Footwear made with your comfort in mind.',
    button_text: 'Shop Sale', image: '/banerShop.jpg', active: true, sort_order: 1,
  },
  {
    placement: 'home-sale', subtitle: 'Seasonal Deals', title: 'End of Season Sale',
    description: 'Stock up on riding gear, apparel, and more while the deals last.',
    button_text: 'Buy Offers', image: '/promo-sale.jpg', active: true, sort_order: 2,
  },
  {
    placement: 'home-trending', subtitle: 'Rider Favorites', title: "THE SEASON'S BEST",
    description: 'Premium performance gear for horse and rider.',
    button_text: 'THE COLLECTION', image: '/promo-trending.jpg', active: true, sort_order: 3,
  },
];

const COUPONS = [
  { code: 'CLUB15',   discount_type: 'percentage', value: 15, min_subtotal: 0,   usage_limit: 500, used_count: 42, expires_at: '2026-12-31', active: true },
  { code: 'EQUUS10',  discount_type: 'percentage', value: 10, min_subtotal: 50,  usage_limit: 300, used_count: 19, expires_at: '2026-12-31', active: true },
  { code: 'SADDLE20', discount_type: 'fixed',      value: 20, min_subtotal: 120, usage_limit: 100, used_count: 8,  expires_at: '2026-12-31', active: true },
];

const REVIEWS = [
  { product_name: 'Heritage Leather Bridle',       product_image: '/review1.jpg', user_name: 'Carlos',  user_avatar: '/user1.png', title: 'Good Quality',   comment: 'I highly recommend buying from this equestrian store.', rating: 5.0, status: 'approved', admin_reply: 'Thank you for riding with us, Carlos!', created_at: '2026-02-14' },
  { product_name: 'Alpine Turnout Blanket',         product_image: '/review2.jpg', user_name: 'Cecilia', user_avatar: '/user1.png', title: 'Good Quality',   comment: 'The turnout blanket fits perfectly and handles winter weather.', rating: 5.0, status: 'approved', created_at: '2026-02-12' },
  { product_name: 'Sport Grip Riding Gloves',       product_image: '/review3.jpg', user_name: 'Emilse',  user_avatar: '/user1.png', title: 'Good Quality',   comment: 'Comfortable riding gloves with great grip on the reins.', rating: 5.0, status: 'approved', created_at: '2026-02-10' },
  { product_name: 'Equinavia Crown Mips Helmet',    product_image: '/review1.jpg', user_name: 'Mateo',   user_avatar: '/user1.png', title: 'Great Comfort',  comment: 'Reliable sizing and top-notch customer care on exchanges.', rating: 5.0, status: 'approved', created_at: '2026-02-08' },
  { product_name: 'Alpine Turnout Blanket',         product_image: '/review2.jpg', user_name: 'Sofia',   user_avatar: '/user1.png', title: 'Built to Last',  comment: 'My horse stays warm and dry during every cold morning.', rating: 5.0, status: 'approved', created_at: '2026-02-05' },
  { product_name: 'Winter Thermal Riding Gloves',   product_image: '/review3.jpg', user_name: 'Lucas',   user_avatar: '/user1.png', title: 'Rider Favorite', comment: 'Outstanding stitching and support for long training days.', rating: 5.0, status: 'approved', created_at: '2026-02-03' },
  { product_name: 'Pro Jump Tendon Boots',          product_image: '/review1.jpg', user_name: 'Valeria', user_avatar: '/user1.png', title: 'Smooth Delivery',comment: 'Arrived quickly before our weekend jumping clinic.', rating: 4.0, status: 'pending',  created_at: '2026-02-01' },
];

const PAYMENT_METHODS = [
  { id: 'credit', name: 'Credit / Debit Card',  description: 'Visa, Mastercard & American Express with 256-bit encryption.', enabled: true, processing_fee: '2.9% + $0.30' },
  { id: 'paypal', name: 'PayPal Express',        description: 'Fast one-click checkout with PayPal buyer protection.',          enabled: true, processing_fee: '3.4% + $0.30' },
  { id: 'bank',   name: 'Bank Transfer',         description: 'Direct ACH / wire settlement for barn & club bulk orders.',      enabled: true, processing_fee: '0.8%' },
];

// site_config rows — each key maps to a JSONB value
const SITE_CONFIG = [
  {
    key: 'home_hero_slides',
    value: [
      { id: 1, subtitle: 'Professional Equipment', title: 'Premium Gear', description: 'Discover unmatched quality in professional riding apparel, horse equipment, and safety gear.', buttonText: 'See Store', image: '/hero.jpg', buttonColor: 'bg-[#4f6ef2] hover:bg-[#3b59d4]' },
      { id: 2, subtitle: 'Limited time only', title: 'Get 30% off', description: 'Footwear made with your comfort in mind so you can put all of your focus into your next session.', buttonText: 'Shop Sale', image: '/banerShop.jpg', buttonColor: 'bg-[#ff4444] hover:bg-[#e63939]' },
      { id: 3, subtitle: 'New Arrivals', title: 'The Winter Collection', description: 'Explore performance thermal blankets and weather-resistant jackets designed for tough sessions.', buttonText: 'Explore New Drops', image: '/categ4.jpg', buttonColor: 'bg-[#2ecc71] hover:bg-[#27ae60]' },
    ],
  },
  {
    key: 'about_hero_slides',
    value: [
      { id: 1, subtitle: 'Our Heritage', title: 'Built For Riders', description: 'Dedicated to equestrian excellence, crafting reliable riding gear and horse care essentials for every discipline.', buttonText: 'Explore Store', image: '/hero.jpg', buttonColor: 'bg-[#4A69E2] hover:bg-[#3b59d4]' },
      { id: 2, subtitle: 'Equestrian Craft', title: 'Quality In Every Detail', description: 'Selected and tested alongside experienced riders to ensure comfort, safety, and lasting durability.', buttonText: 'View Collection', image: '/categ2.jpg', buttonColor: 'bg-[#4A69E2] hover:bg-[#3b59d4]' },
      { id: 3, subtitle: 'Rider Community', title: 'Ride With Confidence', description: 'From daily schooling sessions to competitive arenas, we support horse and rider every step of the way.', buttonText: 'Contact Us', image: '/categ4.jpg', buttonColor: 'bg-[#4A69E2] hover:bg-[#3b59d4]' },
    ],
  },
  {
    key: 'about_values',
    value: {
      image: '/categ4.jpg',
      cards: [
        { id: 1, title: 'OUR MISSION', description: 'To equip every rider and horse with thoughtfully crafted gear that blends comfort, safety, and timeless equestrian performance.' },
        { id: 2, title: 'CRAFTED FOR EXCELLENCE', description: 'Every saddle pad, boot, and riding essential is tested alongside experienced equestrians for lasting durability in the arena and on the trail.' },
      ],
    },
  },
  {
    key: 'services',
    value: {
      title: 'SERVICES',
      image: '/categ4.jpg',
      items: [
        { id: 1, iconKey: 'truck',      title: 'FREE SHIPPING',   description: 'Enjoy free shipping on all orders above $100' },
        { id: 2, iconKey: 'headphones', title: 'SUPPORT 24/7',    description: 'Our support team is there to help you for queries' },
        { id: 3, iconKey: 'rotate',     title: '30 DAYS RETURN',  description: 'Simply return it within 30 days for an exchange' },
        { id: 4, iconKey: 'shield',     title: '100% SECURE PAY', description: 'Your payments are secured with trusted encryption' },
      ],
    },
  },
  {
    key: 'size_guide',
    value: {
      title: 'SIZE & MEASUREMENT GUIDE',
      subtitle: 'Take accurate measurements for rider apparel and horse saddles to ensure comfort, safety, and balanced performance.',
      riderItems: [
        { id: 'rider-head',   title: 'Helmet / Head',           badge: 'Safety Fit',  howToMeasure: 'Wrap a flexible tape horizontally 1 cm above your eyebrows and ears around the widest part of your head.', fitTip: 'If between sizes, pick the larger dial-fit shell and adjust the rear dial until snug without pressure points.' },
        { id: 'rider-torso',  title: 'Torso / Jackets & Vests', badge: 'Apparel',     howToMeasure: 'Measure the fullest part of your chest under the arms while keeping the tape level across your shoulder blades.', fitTip: 'Show jackets should allow full arm reach over fences; safety vests must sit 2-3 cm above the cantle when seated.' },
        { id: 'rider-legs',   title: 'Legs & Waist / Breeches', badge: 'Lower Body',  howToMeasure: 'Measure natural waist above the hip bone and full hip circumference; measure inseam from crotch to ankle bone.', fitTip: 'Breeches should fit like a second skin without bunching behind the knee inside tall riding boots.' },
        { id: 'rider-boots',  title: 'Footwear / Tall Boots',   badge: 'Foot & Calf', howToMeasure: 'Measure foot length standing barefoot, plus calf circumference at the widest point wearing breeches and riding socks.', fitTip: 'New leather tall boots drop 1-1.5 cm at the ankle after breaking in; start slightly snug at the top.' },
      ],
      riderChart: [
        { size: 'XS', headCm: '52 - 54 cm', chestCm: '80 - 85 cm',   waistCm: '62 - 67 cm', bootEuUs: 'EU 36 / US 6' },
        { size: 'S',  headCm: '55 - 56 cm', chestCm: '86 - 91 cm',   waistCm: '68 - 73 cm', bootEuUs: 'EU 38 / US 7.5' },
        { size: 'M',  headCm: '57 - 58 cm', chestCm: '92 - 97 cm',   waistCm: '74 - 79 cm', bootEuUs: 'EU 40 / US 9' },
        { size: 'L',  headCm: '59 - 60 cm', chestCm: '98 - 104 cm',  waistCm: '80 - 86 cm', bootEuUs: 'EU 42 / US 10.5' },
        { size: 'XL', headCm: '61 - 62 cm', chestCm: '105 - 112 cm', waistCm: '87 - 94 cm', bootEuUs: 'EU 44 / US 11.5' },
      ],
      saddleItems: [
        { id: 'saddle-seat',   title: 'Rider Seat Size (Inches)',    badge: 'Seat Length',     howToMeasure: 'Measure diagonally from the center of the pommel nail head to the center of the cantle.', fitTip: "Leave a flat hand's width (~4 fingers) behind your seat on the cantle so your pelvis stays centered." },
        { id: 'saddle-tree',   title: 'Tree / Gullet & Wither Fit', badge: 'Horse Shoulder',  howToMeasure: "Use a flexible curve gauge 2 fingers behind the horse's shoulder blade to capture the wither angle.", fitTip: 'Ensure 2.5-3 fingers of vertical wither clearance under load and at least a 4-finger spinal channel.' },
        { id: 'saddle-panels', title: 'Panel & Flap Length',        badge: 'Back & Leg',      howToMeasure: "Check that saddle panels stop before the horse's 18th thoracic rib.", fitTip: 'Jumping requires shorter, forward-cut flaps; dressage uses longer straighter flaps for an elongated leg.' },
        { id: 'saddle-depth',  title: 'Seat Depth & Knee Blocks',   badge: 'Balance',         howToMeasure: 'Evaluate rider discipline: flat/open seats allow hip freedom over fences, while deep seats stabilize pelvic alignment.', fitTip: 'Velcro or molded knee blocks should support the front of the thigh without forcing the knee outward.' },
      ],
      saddleChart: [
        { seatInches: '16.5"', riderPantSize: 'XS / US 0-2',   gulletWidth: 'Narrow - Medium (28-30 cm)', flapLength: 'Short (12.5" - 13")' },
        { seatInches: '17.0"', riderPantSize: 'S / US 4-6',    gulletWidth: 'Medium (30-31 cm)',          flapLength: 'Regular (13.5" - 14")' },
        { seatInches: '17.5"', riderPantSize: 'M / US 8-10',   gulletWidth: 'Medium-Wide (32 cm)',        flapLength: 'Regular / Long (14" - 14.5")' },
        { seatInches: '18.0"', riderPantSize: 'L-XL / US 12+', gulletWidth: 'Wide / X-Wide (33-35 cm)',  flapLength: 'Long (14.5" - 15.5")' },
      ],
    },
  },
  {
    key: 'contact',
    value: {
      title: 'CONTACT', headline: 'JOIN OUR CLUB & GET 15% OFF',
      phone: '+1 (234) 567-890', email: 'example@mail.com',
      address: '1240 Saddlebrook Rd, Lexington, KY',
    },
  },
];

// ── MAIN ─────────────────────────────────────────────────────

async function main() {
  const client = await pool.connect();
  try {
    // 1. Apply schema
    const schemaPath = join(__dirname, 'schema.sql');
    const schemaSql = readFileSync(schemaPath, 'utf8');
    await client.query(schemaSql);
    console.log('✔ Schema applied');

    await client.query('BEGIN');

    // 2. Users
    const userIds = {};
    for (const u of USERS) {
      const { rows } = await client.query(
        `INSERT INTO users (role, first_name, last_name, email, password_hash, phone, address, city, postal_code, country)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()
         RETURNING id, email`,
        [u.role, u.first_name, u.last_name, u.email, await hashPassword(u.password),
         u.phone, u.address, u.city, u.postal_code, u.country]
      );
      userIds[u.email] = rows[0].id;
    }
    console.log('✔ Users seeded');

    // 3. Products + colors + variants
    for (const p of PRODUCTS) {
      const { rows: [prod] } = await client.query(
        `INSERT INTO products
           (slug, name, short_description, description, price, regular_price,
            badge, category, product_type, gender, image, images, sku, brand, tags, sales_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (slug) DO UPDATE SET updated_at = NOW()
         RETURNING id`,
        [p.slug, p.name, p.short_description, p.description, p.price, p.regular_price,
         p.badge, p.category, p.product_type, p.gender, p.image,
         p.images, p.sku, p.brand, p.tags, p.sales_count]
      );
      const productId = prod.id;

      // Colors
      const colorIds = {};
      for (const c of p.colors) {
        const { rows: [col] } = await client.query(
          `INSERT INTO product_colors (product_id, color_key, name, hex, is_default)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (product_id, color_key) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [productId, c.color_key, c.name, c.hex, c.is_default]
        );
        colorIds[c.color_key] = col.id;
      }

      // Variants — use default color for all sizes
      const defaultColor = p.colors.find(c => c.is_default) || p.colors[0];
      const defaultColorId = colorIds[defaultColor.color_key];
      for (const s of p.sizes) {
        await client.query(
          `INSERT INTO product_variants (product_id, color_id, size, stock, is_default)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (product_id, color_id, size) DO UPDATE SET stock = EXCLUDED.stock`,
          [productId, defaultColorId, s.size, s.stock, s.size === 'M']
        );
      }
    }
    console.log('✔ Products, colors & variants seeded');

    // 4. Banners
    for (const b of BANNERS) {
      await client.query(
        `INSERT INTO banners (placement, subtitle, title, description, button_text, image, active, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT DO NOTHING`,
        [b.placement, b.subtitle, b.title, b.description, b.button_text, b.image, b.active, b.sort_order]
      );
    }
    console.log('✔ Banners seeded');

    // 5. Coupons
    for (const c of COUPONS) {
      await client.query(
        `INSERT INTO coupons (code, discount_type, value, min_subtotal, usage_limit, used_count, expires_at, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (code) DO NOTHING`,
        [c.code, c.discount_type, c.value, c.min_subtotal, c.usage_limit, c.used_count, c.expires_at, c.active]
      );
    }
    console.log('✔ Coupons seeded');

    // 6. Reviews
    for (const r of REVIEWS) {
      await client.query(
        `INSERT INTO reviews (product_name, product_image, user_name, user_avatar, title, comment, rating, status, admin_reply, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT DO NOTHING`,
        [r.product_name, r.product_image, r.user_name, r.user_avatar,
         r.title, r.comment, r.rating, r.status, r.admin_reply ?? null, r.created_at]
      );
    }
    console.log('✔ Reviews seeded');

    // 7. Payment methods
    for (const pm of PAYMENT_METHODS) {
      await client.query(
        `INSERT INTO payment_methods (id, name, description, enabled, processing_fee)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (id) DO UPDATE SET enabled = EXCLUDED.enabled`,
        [pm.id, pm.name, pm.description, pm.enabled, pm.processing_fee]
      );
    }
    console.log('✔ Payment methods seeded');

    // 8. Site config
    for (const cfg of SITE_CONFIG) {
      await client.query(
        `INSERT INTO site_config (key, value) VALUES ($1,$2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [cfg.key, JSON.stringify(cfg.value)]
      );
    }
    console.log('✔ Site config seeded');

    await client.query('COMMIT');
    console.log('\n🎉 Database initialised successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('✖ Init failed — rolled back:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
