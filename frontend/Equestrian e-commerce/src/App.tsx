import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/admin-components/AdminLayout';
import { CartProvider }       from './context/CartContext';
import { AuthProvider }       from './context/AuthContext';
import { FavoritesProvider }  from './context/FavoritesContext';
import { ProductsProvider }   from './context/ProductsContext';
import { OrdersProvider }     from './context/OrdersContext';
import { SiteConfigProvider } from './context/SiteConfigContext';

// ── Lazy pages ────────────────────────────────────────────────
const HomePage      = lazy(() => import('./pages/Home'));
const ShopPage      = lazy(() => import('./pages/Shop'));
const ProductPage   = lazy(() => import('./pages/Product'));
const CartPage      = lazy(() => import('./pages/Cart'));
const FavoritesPage = lazy(() => import('./pages/Favorites'));
const CheckoutPage  = lazy(() => import('./pages/Checkout'));
const AboutPage     = lazy(() => import('./pages/About'));
const LoginPage     = lazy(() => import('./pages/Login'));
const RegisterPage  = lazy(() => import('./pages/Register'));
const ProfilePage   = lazy(() => import('./pages/Profile'));

// Admin pages
const AdminDashboard    = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts     = lazy(() => import('./pages/admin/AdminProducts'));
const AdminProductForm  = lazy(() => import('./pages/admin/AdminProductForm'));
const AdminOrders       = lazy(() => import('./pages/admin/AdminOrders'));
const AdminOrderDetails = lazy(() => import('./pages/admin/AdminOrderDetails'));
const AdminCustomers    = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminCampaign     = lazy(() => import('./pages/admin/AdminCampaign'));
const AdminReviews      = lazy(() => import('./pages/admin/AdminReviews'));
const AdminPayments     = lazy(() => import('./pages/admin/AdminPayments'));
const AdminSettings     = lazy(() => import('./pages/admin/AdminSettings'));
const AdminHelp         = lazy(() => import('./pages/admin/AdminHelp'));

// ── Spinner ───────────────────────────────────────────────────
function PageSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <span className="w-10 h-10 rounded-full border-4 border-[#4A69E2] border-t-transparent animate-spin" />
    </div>
  );
}

const AUTH_ROUTES = new Set(['/login', '/register']);

function AppLayout() {
  const { pathname } = useLocation();
  const isAuthPage  = AUTH_ROUTES.has(pathname);
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');

  // ── Admin shell ───────────────────────────────────────────
  if (isAdminPage) {
    return (
      <ProtectedRoute
        requiredRole="admin"
        redirectMessage="Inicia sesión con una cuenta de administrador para acceder al panel."
      >
        <AdminLayout>
          <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/admin"                        element={<AdminDashboard />} />
              <Route path="/admin/products"               element={<AdminProducts />} />
              <Route path="/admin/products/new"           element={<AdminProductForm />} />
              <Route path="/admin/products/:productId"    element={<AdminProductForm />} />
              <Route path="/admin/orders"                 element={<AdminOrders />} />
              <Route path="/admin/orders/:orderId"        element={<AdminOrderDetails />} />
              <Route path="/admin/customers"              element={<AdminCustomers />} />
              <Route path="/admin/campaign"               element={<AdminCampaign />} />
              <Route path="/admin/reviews"                element={<AdminReviews />} />
              <Route path="/admin/payments"               element={<AdminPayments />} />
              <Route path="/admin/settings"               element={<AdminSettings />} />
              <Route path="/admin/help"                   element={<AdminHelp />} />
            </Routes>
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  // ── Auth pages — no Navbar / Footer ──────────────────────
  if (isAuthPage) {
    return (
      <div className="min-h-screen w-full bg-background">
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Routes>
        </Suspense>
      </div>
    );
  }

  // ── Public / client shell ─────────────────────────────────
  return (
    <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto">
        <Navbar onSearch={(q) => console.log('Search:', q)} />
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route path="/"               element={<HomePage />} />
            <Route path="/home"           element={<HomePage />} />
            <Route path="/shop"           element={<ShopPage />} />
            <Route path="/product"        element={<ProductPage />} />
            <Route path="/product/:productId" element={<ProductPage />} />
            <Route path="/cart"           element={<CartPage />} />
            <Route path="/favoritos"      element={<FavoritesPage />} />
            <Route path="/about"          element={<AboutPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute redirectMessage="Inicia sesión o regístrate para completar tu compra.">
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/perfil"
              element={
                <ProtectedRoute redirectMessage="Inicia sesión para acceder a tu perfil.">
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute redirectMessage="Inicia sesión para acceder a tu perfil.">
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <SiteConfigProvider>
          <ProductsProvider>
            <OrdersProvider>
              <CartProvider>
                <AppLayout />
              </CartProvider>
            </OrdersProvider>
          </ProductsProvider>
        </SiteConfigProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}
