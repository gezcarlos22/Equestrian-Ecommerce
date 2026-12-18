# 🐴 Equestrian E-Commerce

Plataforma de e-commerce especializada en productos ecuestres. Monorepo con backend Node.js + frontend React, base de datos PostgreSQL y panel de administración completo.

---

## Tecnologías

### Frontend
| Tecnología | Versión | Uso |
|---|---|---|
| React | 19 | UI library |
| TypeScript | 5.9 | Tipado estático |
| Vite | 7 | Bundler y dev server |
| Tailwind CSS | 4 | Estilos utilitarios |
| React Router DOM | 7 | Enrutamiento SPA |
| Lucide React | 0.575 | Iconografía |

### Backend
| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | 18+ | Runtime |
| Express | 4 | Framework HTTP |
| PostgreSQL | 15+ | Base de datos relacional |
| pg | 8 | Driver PostgreSQL |
| JSON Web Token | 9 | Autenticación stateless |
| bcryptjs | 2 | Hash de contraseñas |
| Helmet | 7 | Headers de seguridad HTTP |
| CORS | 2 | Control de origen cruzado |
| dotenv | 16 | Variables de entorno |

---

## Estructura del proyecto

```
-S02-26-Equipo-07/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # Pool de conexión PostgreSQL
│   │   ├── controllers/
│   │   │   ├── authController.js   # Login, register, perfil
│   │   │   ├── productController.js# CRUD productos + stock
│   │   │   ├── orderController.js  # Órdenes + analytics
│   │   │   ├── campaignController.js# Banners, cupones, emails
│   │   │   └── siteController.js   # Reviews, config, pagos
│   │   ├── db/
│   │   │   ├── schema.sql          # Esquema PostgreSQL completo
│   │   │   └── initDb.js           # Seed con datos iniciales
│   │   ├── middleware/
│   │   │   └── auth.js             # JWT + roles + validación
│   │   ├── models/
│   │   │   ├── userModel.js
│   │   │   ├── productModel.js
│   │   │   ├── orderModel.js       # Transacciones ACID + locking
│   │   │   ├── campaignModel.js
│   │   │   ├── configModel.js      # JSONB upsert
│   │   │   └── reviewModel.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   ├── campaignRoutes.js
│   │   │   └── siteRoutes.js
│   │   ├── server.js               # App Express configurada
│   │   └── index.js                # Entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    └── Equestrian e-commerce/
        ├── src/
        │   ├── components/
        │   │   ├── about-components/
        │   │   ├── admin-components/
        │   │   ├── auth-components/
        │   │   ├── cart-components/
        │   │   ├── checkout-components/
        │   │   ├── home-components/
        │   │   ├── product-components/
        │   │   ├── shop-components/
        │   │   ├── Navbar.tsx
        │   │   ├── Footer.tsx
        │   │   └── ProtectedRoute.tsx
        │   ├── context/
        │   │   ├── AuthContext.tsx      # JWT auth + persistencia
        │   │   ├── CartContext.tsx      # Carrito persistente
        │   │   ├── ProductsContext.tsx
        │   │   ├── OrdersContext.tsx
        │   │   └── SiteConfigContext.tsx
        │   ├── hooks/
        │   │   └── useAdminApi.ts      # Bridge API ↔ contextos
        │   ├── lib/
        │   │   └── api.ts              # Cliente HTTP centralizado
        │   ├── pages/
        │   │   ├── admin/
        │   │   │   ├── AdminDashboard.tsx
        │   │   │   ├── AdminProducts.tsx
        │   │   │   ├── AdminOrders.tsx
        │   │   │   ├── AdminCampaign.tsx
        │   │   │   ├── AdminReviews.tsx
        │   │   │   ├── AdminPayments.tsx
        │   │   │   └── AdminSettings.tsx
        │   │   ├── Home.tsx
        │   │   ├── Shop.tsx
        │   │   ├── Product.tsx
        │   │   ├── Cart.tsx
        │   │   ├── Checkout.tsx
        │   │   ├── About.tsx
        │   │   ├── Login.tsx
        │   │   ├── Register.tsx
        │   │   └── Profile.tsx
        │   ├── App.tsx                 # Rutas + lazy loading
        │   └── main.tsx
        ├── .env.example
        └── package.json
```

---

## Base de datos

### Tablas principales

| Tabla | Descripción |
|---|---|
| `users` | Usuarios con roles `admin` / `client` |
| `products` | Catálogo con slug auto-generado |
| `product_colors` | Colores por producto |
| `product_variants` | Tallas + stock por color |
| `orders` | Órdenes con estado y total |
| `order_items` | Ítems por orden |
| `banners` | Banners del hero/home |
| `coupons` | Cupones de descuento |
| `email_campaigns` | Campañas de email marketing |
| `reviews` | Reseñas con moderación |
| `site_config` | Configuración JSONB (hero, about, servicios) |
| `payment_methods` | Métodos de pago habilitados |

### Vista
- `product_stock` — stock agregado por producto y color

---

## API Endpoints

### Auth — `/api/auth`
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/register` | Registro de usuario |
| POST | `/login` | Login → JWT |
| GET | `/me` | Validar token actual |
| PATCH | `/profile` | Actualizar perfil |
| PATCH | `/password` | Cambiar contraseña |

### Productos — `/api/products`
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Listar productos |
| GET | `/:slug` | Detalle por slug |
| POST | `/` | Crear producto (admin) |
| PATCH | `/:id` | Editar producto (admin) |
| DELETE | `/:id` | Eliminar producto (admin) |
| PATCH | `/:id/stock` | Actualizar stock (admin) |

### Órdenes — `/api/orders`
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/` | Crear orden (auth) |
| GET | `/my` | Mis órdenes (auth) |
| GET | `/admin` | Todas las órdenes (admin) |
| PATCH | `/:id/status` | Cambiar estado (admin) |
| GET | `/admin/analytics` | Métricas de ventas (admin) |
| GET | `/admin/customers` | Lista de clientes (admin) |

### Campañas — `/api/campaigns`
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/banners` | Banners activos |
| POST | `/banners` | Crear banner (admin) |
| PATCH | `/banners/:id` | Editar banner (admin) |
| DELETE | `/banners/:id` | Eliminar banner (admin) |
| GET | `/coupons/validate/:code` | Validar cupón |
| POST | `/coupons` | Crear cupón (admin) |
| POST | `/email` | Enviar campaña (admin) |
| GET | `/analytics` | Métricas campañas (admin) |

### Sitio — `/api`
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/reviews` | Reviews aprobadas |
| PATCH | `/reviews/:id` | Moderar review (admin) |
| DELETE | `/reviews/:id` | Eliminar review (admin) |
| GET | `/config` | Configuración del sitio |
| PUT | `/config` | Guardar config JSONB (admin) |
| GET | `/payment-methods` | Métodos de pago |
| PATCH | `/payment-methods/:id` | Habilitar/deshabilitar (admin) |

---

## Funcionalidades

### Storefront (cliente)
- Catálogo con filtros por categoría, color y talla
- Detalle de producto con selector de variante y stock en tiempo real
- Carrito persistente (sobrevive al logout)
- Checkout con validación de cupones
- Historial de órdenes en perfil
- Reseñas de productos

### Panel de administración (`/admin`)
- **Dashboard** — métricas de ventas y clientes
- **Productos** — CRUD completo con gestión de stock
- **Órdenes** — listado y cambio de estado
- **Campañas** — banners, cupones y email marketing
- **Reviews** — moderación y respuestas
- **Pagos** — habilitar/deshabilitar métodos de pago
- **Configuración** — edición de Hero, About, Servicios, Guía de tallas y Contacto (almacenado como JSONB)

### Seguridad
- JWT con expiración configurable (default 7 días)
- Contraseñas hasheadas con bcrypt
- Headers de seguridad via Helmet
- CORS restrictivo por lista de orígenes
- Rutas admin protegidas por rol en frontend y backend
- Transacciones ACID con `SELECT FOR UPDATE` en órdenes (prevención de deadlocks)

---

## Diseño

- **Colores**: `#4A69E2` (azul primario), `#232321` (negro), `#E7E7E3` (fondo)
- **Tipografía**: Rubik (headings, uppercase bold) + Open Sans (body)
- **Bordes**: `rounded-xl` / `rounded-2xl` / `rounded-3xl`
- **Componentes**: todos los botones usan `cursor-pointer`

---

## Configuración y arranque

### Requisitos previos
- Node.js 18+
- PostgreSQL 15+

### 1. Crear la base de datos

```bash
# Con psql en el PATH
psql -U postgres -c "CREATE DATABASE equestrian_db;"

# O con ruta completa en Windows
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE equestrian_db;"
```

### 2. Backend

```bash
cd "C:\Users\gezca\OneDrive\Escritorio\Carlos\Proyecto\No Country\-S02-26-Equipo-07\backend"

npm install
copy .env.example .env
```

Editar `.env` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=equestrian_db
DB_USER=postgres
DB_PASSWORD=tu_password
PORT=3001
JWT_SECRET=cambia_esto_en_produccion
JWT_EXPIRES=7d
CORS_ORIGIN=http://localhost:5173
```

```bash
npm run db:init   # Crea tablas + seed (solo una vez)
npm run dev       # http://localhost:3001
```

### 3. Frontend (terminal separada)

```bash
cd "C:\Users\gezca\OneDrive\Escritorio\Carlos\Proyecto\No Country\-S02-26-Equipo-07\frontend\Equestrian e-commerce"

npm install
npm run dev       # http://localhost:5173
```

### Usuarios de prueba (seed)

| Rol | Email | Contraseña |
|---|---|---|
| Admin | admin@equestrian.com | admin123 |
| Cliente | demo@equestrian.com | demo123 |

---

## Scripts disponibles

### Backend
| Script | Descripción |
|---|---|
| `npm run dev` | Servidor con hot-reload (`--watch`) |
| `npm start` | Servidor producción |
| `npm run db:init` | Inicializar schema + seed |

### Frontend
| Script | Descripción |
|---|---|
| `npm run dev` | Dev server Vite |
| `npm run build` | Build de producción |
| `npm run preview` | Preview del build |
| `npm run lint` | ESLint |

---

## Variables de entorno

### Backend (`backend/.env`)
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=equestrian_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=3001
JWT_SECRET=change_me_in_production
JWT_EXPIRES=7d
CORS_ORIGIN=http://localhost:5173
SEED_ADMIN_PASSWORD=admin123
```

### Frontend (`frontend/Equestrian e-commerce/.env`)
```env
VITE_API_URL=http://localhost:3001/api
```

---

## Despliegue en Render y Vercel

1. Importa el repositorio en Render usando `render.yaml`. Crea una base PostgreSQL administrada y configura su URL interna como `DATABASE_URL` en el Web Service.
2. Configura `CORS_ORIGIN` con el origen HTTPS de Vercel. Render genera `JWT_SECRET`; define `SEED_ADMIN_PASSWORD` como secreto antes de ejecutar el seed.
3. Cuando la base esté disponible, ejecuta `npm run db:init` una sola vez desde `backend/`. En producción el seed exige `SEED_ADMIN_PASSWORD`; usa una contraseña única y no compartas sus credenciales. Comprueba `/api/health`.
4. En Vercel, selecciona `frontend/Equestrian e-commerce` como Root Directory y configura `VITE_API_URL` con `https://<backend>/api`. `vercel.json` reescribe las rutas de React Router hacia `index.html`.
5. Valida registro, login, compra/stock y cambios desde administración; revisa CORS y que las operaciones persistan después de recargar.

No agregues archivos `.env` al repositorio. Usa las variables del panel de cada proveedor para valores reales.
