-- ============================================================
-- Equestrian E-Commerce — PostgreSQL 15+ Schema
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. ROLES & USERS
-- ============================================================
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('client', 'admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  role          user_role   NOT NULL DEFAULT 'client',
  first_name    VARCHAR(80) NOT NULL,
  last_name     VARCHAR(80) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT        NOT NULL,
  phone         VARCHAR(30),
  address       TEXT,
  city          VARCHAR(100),
  postal_code   VARCHAR(20),
  country       VARCHAR(80),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. PRODUCTS
-- ============================================================
DO $$ BEGIN CREATE TYPE product_badge AS ENUM ('New', 'Trending', 'Sale'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE product_category AS ENUM ('Horse Equipment', 'Rider Gear', 'Horse Care', 'Riding Apparel'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE product_type AS ENUM ('Helmets', 'Footwear', 'Gloves', 'Accessories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE product_gender AS ENUM ('Men', 'Women'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS products (
  id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              VARCHAR(200)    NOT NULL UNIQUE,
  name              VARCHAR(200)    NOT NULL,
  short_description TEXT,
  description       TEXT,
  price             NUMERIC(10,2)   NOT NULL CHECK (price >= 0),
  regular_price     NUMERIC(10,2)   CHECK (regular_price >= 0),
  rating            NUMERIC(2,1)    NOT NULL DEFAULT 5.0 CHECK (rating BETWEEN 0 AND 5),
  badge             product_badge,
  category          product_category NOT NULL,
  product_type      product_type    NOT NULL,
  gender            product_gender  NOT NULL,
  image             TEXT            NOT NULL,
  images            TEXT[]          NOT NULL DEFAULT '{}',
  sku               VARCHAR(50)     UNIQUE,
  brand             VARCHAR(100),
  tags              TEXT[]          NOT NULL DEFAULT '{}',
  sales_count       INT             NOT NULL DEFAULT 0,
  active            BOOLEAN         NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. PRODUCT VARIANTS (color × size) & STOCK
-- ============================================================
CREATE TABLE IF NOT EXISTS product_colors (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID        NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color_key  VARCHAR(50) NOT NULL,
  name       VARCHAR(80) NOT NULL,
  hex        VARCHAR(7)  NOT NULL,
  is_default BOOLEAN     NOT NULL DEFAULT FALSE,
  UNIQUE (product_id, color_key)
);

DO $$ BEGIN CREATE TYPE size_label AS ENUM ('XS', 'S', 'M', 'L', 'XL'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS product_variants (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID        NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color_id     UUID        NOT NULL REFERENCES product_colors(id) ON DELETE CASCADE,
  size         size_label  NOT NULL,
  stock        INT         NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_default   BOOLEAN     NOT NULL DEFAULT FALSE,
  UNIQUE (product_id, color_id, size)
);

-- Aggregate stock view
CREATE OR REPLACE VIEW product_stock AS
  SELECT product_id, SUM(stock) AS total_stock
  FROM product_variants
  GROUP BY product_id;

-- ============================================================
-- 4. ORDERS & PAYMENTS
-- ============================================================
DO $$ BEGIN CREATE TYPE order_status AS ENUM ('Pending', 'Delivered', 'Canceled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS orders (
  id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID          REFERENCES users(id) ON DELETE SET NULL,
  customer_name    VARCHAR(160)  NOT NULL,
  customer_email   VARCHAR(255)  NOT NULL,
  customer_phone   VARCHAR(30),
  shipping_address TEXT          NOT NULL,
  shipping_method  VARCHAR(80)   NOT NULL DEFAULT 'Standard Delivery',
  payment_method   VARCHAR(80)   NOT NULL,
  card_last4       CHAR(4),
  status           order_status  NOT NULL DEFAULT 'Pending',
  note             TEXT,
  subtotal         NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
  tax              NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
  discount         NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  delivery_cost    NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (delivery_cost >= 0),
  total            NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  is_read          BOOLEAN       NOT NULL DEFAULT FALSE,
  coupon_code      VARCHAR(30),
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID          NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   UUID          REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(200)  NOT NULL,
  product_image TEXT,
  size         VARCHAR(10)   NOT NULL,
  color        VARCHAR(80),
  quantity     INT           NOT NULL CHECK (quantity > 0),
  unit_price   NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  line_total   NUMERIC(10,2) NOT NULL CHECK (line_total >= 0)
);

-- ============================================================
-- 5. CAMPAIGNS — BANNERS & COUPONS
-- ============================================================
DO $$ BEGIN CREATE TYPE banner_placement AS ENUM ('shop-banner', 'home-sale', 'home-trending', 'promo-strip'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS banners (
  id          UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
  placement   banner_placement NOT NULL,
  subtitle    VARCHAR(120),
  title       VARCHAR(200)     NOT NULL,
  description TEXT,
  button_text VARCHAR(80),
  image       TEXT             NOT NULL,
  active      BOOLEAN          NOT NULL DEFAULT TRUE,
  sort_order  INT              NOT NULL DEFAULT 1,
  created_at  TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

DO $$ BEGIN CREATE TYPE discount_type AS ENUM ('percentage', 'fixed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS coupons (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  code           VARCHAR(30)   NOT NULL UNIQUE,
  discount_type  discount_type NOT NULL,
  value          NUMERIC(10,2) NOT NULL CHECK (value > 0),
  min_subtotal   NUMERIC(10,2) NOT NULL DEFAULT 0,
  usage_limit    INT           NOT NULL DEFAULT 0,
  used_count     INT           NOT NULL DEFAULT 0,
  expires_at     DATE          NOT NULL,
  active         BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_campaigns (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  segment          VARCHAR(80) NOT NULL,
  subject          TEXT        NOT NULL,
  body             TEXT        NOT NULL,
  recipients_count INT         NOT NULL DEFAULT 0,
  sent_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 6. REVIEWS
-- ============================================================
DO $$ BEGIN CREATE TYPE review_status AS ENUM ('approved', 'pending', 'hidden'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS reviews (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID          REFERENCES users(id) ON DELETE SET NULL,
  product_id    UUID          REFERENCES products(id) ON DELETE SET NULL,
  product_name  VARCHAR(200),
  product_image TEXT,
  user_name     VARCHAR(120)  NOT NULL,
  user_avatar   TEXT,
  title         VARCHAR(200),
  comment       TEXT          NOT NULL,
  rating        NUMERIC(2,1)  NOT NULL CHECK (rating BETWEEN 1 AND 5),
  status        review_status NOT NULL DEFAULT 'pending',
  admin_reply   TEXT,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. SITE CONFIGURATION (editable via Admin)
-- ============================================================
-- One row per config key; value is JSONB for flexibility
CREATE TABLE IF NOT EXISTS site_config (
  key        VARCHAR(80) PRIMARY KEY,
  value      JSONB       NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. PAYMENT METHODS CONFIG
-- ============================================================
CREATE TABLE IF NOT EXISTS payment_methods (
  id             VARCHAR(20) PRIMARY KEY,  -- 'credit' | 'paypal' | 'bank'
  name           VARCHAR(80) NOT NULL,
  description    TEXT,
  enabled        BOOLEAN     NOT NULL DEFAULT TRUE,
  processing_fee VARCHAR(30)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_category    ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_badge       ON products(badge);
CREATE INDEX IF NOT EXISTS idx_products_active      ON products(active);
CREATE INDEX IF NOT EXISTS idx_variants_product     ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user          ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status        ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order    ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product      ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status       ON reviews(status);


-- ============================================================
-- FAVORITOS (Wishlist / Likes)
-- ============================================================
CREATE TABLE IF NOT EXISTS favoritos (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id  UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  producto_id UUID        NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (usuario_id, producto_id)
);

CREATE INDEX IF NOT EXISTS idx_favoritos_usuario ON favoritos(usuario_id);
