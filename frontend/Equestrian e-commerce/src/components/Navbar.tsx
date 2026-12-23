import { useState, useEffect } from "react";
import { Search, Heart, User, ShoppingBag, ChevronDown, Menu, X, LogIn, Shield } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";

interface HeaderProps {
  logoUrl?: string;
  cartItemCount?: number;
  favoriteCount?: number;
  onSearch?: (query: string) => void;
  onCartClick?: () => void;
  onFavoriteClick?: () => void;
  onProfileClick?: () => void;
}

const Header = ({
  logoUrl = "/logo.png",
  cartItemCount,
  favoriteCount,
  onSearch,
  onFavoriteClick,
  onProfileClick,
}: HeaderProps) => {
  const { totalItems } = useCart();
  const { favorites } = useFavorites();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const resolvedCartCount = cartItemCount ?? totalItems;
  const resolvedFavoriteCount = favoriteCount ?? favorites.length;

  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery);
    }
  };

  const handleProfileClick = () => {
    if (onProfileClick) {
      onProfileClick();
    }
    navigate("/perfil");
  };

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`
      bg-white
      sticky 
      top-0 
      z-50
      transition-all 
      duration-300
      ${
        isScrolled
          ? "rounded-b-3xl shadow-md border-b border-gray-200"
          : "rounded-3xl shadow-md border border-gray-200"
      }
    `}
    >
      <div className="max-w-7xl mx-auto my-2 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between md:grid md:grid-cols-3 h-16 sm:h-20">
          {/* Columna izquierda - Navegación y menú móvil */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <Link to="/home" className="flex-shrink-0 md:hidden">
              <img
                src={logoUrl}
                alt="Logo"
                className="h-12 sm:h-16 w-auto object-contain ml-1 sm:ml-2"
              />
            </Link>

            {/* Navegación desktop */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/home"
                className="text-md font-extrabold font-rubik text-black uppercase tracking-wide transition-colors"
              >
                Home
              </Link>

              <div className="relative">
                <button
                  onClick={() => setIsShopDropdownOpen(!isShopDropdownOpen)}
                  className="flex items-center gap-1 text-md font-extrabold font-rubik text-black uppercase tracking-wide transition-colors cursor-pointer"
                >
                  Shop
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${
                      isShopDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isShopDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white py-2 rounded-lg shadow-lg border border-gray-200">
                    <Link
                      to="/shop"
                      onClick={() => setIsShopDropdownOpen(false)}
                      className="block mx-2 px-4 py-2 text-sm text-gray-700 rounded-md hover:bg-blue hover:text-white"
                    >
                      Trending
                    </Link>
                    <Link
                      to="/shop"
                      onClick={() => setIsShopDropdownOpen(false)}
                      className="block mx-2 px-4 py-2 text-sm text-gray-700 rounded-md hover:bg-blue hover:text-white"
                    >
                      Sale
                    </Link>
                    <Link
                      to="/shop"
                      onClick={() => setIsShopDropdownOpen(false)}
                      className="block mx-2 px-4 py-2 text-sm text-gray-700 rounded-md hover:bg-blue hover:text-white"
                    >
                      New
                    </Link>
                    <Link
                      to="/shop"
                      onClick={() => setIsShopDropdownOpen(false)}
                      className="block mx-2 px-4 py-2 text-sm text-gray-700 rounded-md hover:bg-blue hover:text-white"
                    >
                      All
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/about"
                className="text-md font-extrabold font-rubik text-black uppercase tracking-wide transition-colors"
              >
                About Us
              </Link>
            </nav>
          </div>

          {/* Columna centro - Logo (solo desktop) */}
          <div className="hidden md:flex justify-center flex-shrink-0">
            <Link to="/home">
              <img
                src={logoUrl}
                alt="Logo"
                className="h-16 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Columna derecha - Iconos y Auth (Login/Perfil último a la derecha) */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setIsDesktopSearchOpen(!isDesktopSearchOpen)}
              className="hidden md:block md:p-2 md:hover:bg-gray-100 md:rounded-xl md:transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search size={22} className="text-gray-700 rounded-md" />
            </button>

            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
              aria-label="Search"
            >
              <Search size={22} className="text-gray-700 rounded-md" />
            </button>

            {/* Favoritos */}
            <button
              onClick={() => {
                if (onFavoriteClick) onFavoriteClick();
                else navigate("/favoritos");
              }}
              className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors group cursor-pointer"
              aria-label="Favorites"
            >
              <Heart
                size={22}
                className="text-gray-700 rounded-md group-hover:text-red-500 transition-colors"
              />
              {resolvedFavoriteCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {resolvedFavoriteCount}
                </span>
              )}
            </button>

            {/* Carrito */}
            <button
              onClick={() => navigate("/cart")}
              className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors group cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag
                size={22}
                className="text-gray-700 rounded-md group-hover:text-black transition-colors"
              />
              {resolvedCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {resolvedCartCount}
                </span>
              )}
            </button>

            {/* Perfil o Login dinámico - Último a la derecha */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1.5 ml-1">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider shadow-sm transition-all active:scale-[0.98]"
                  >
                    <Shield size={14} />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  onClick={handleProfileClick}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
                  aria-label="User profile"
                  title={`${user.firstName} ${user.lastName}`}
                >
                  <User size={20} className="text-[#4A69E2]" />
                  <span className="hidden lg:inline text-xs font-rubik font-bold uppercase tracking-wider text-black max-w-[90px] truncate">
                    {user.firstName}
                  </span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#232321] hover:bg-[#4A69E2] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider shadow-sm transition-all active:scale-[0.98] ml-1"
                aria-label="Login"
              >
                <LogIn size={15} />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}
          </div>
        </div>

        {/* Barra búsqueda desktop */}
        {isDesktopSearchOpen && (
          <div className="hidden md:block pt-2 border-t border-gray-200">
            <form onSubmit={handleSearch} className="relative max-w-md mx-auto">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-black transition-colors"
                autoFocus
              />
              <button
                type="submit"
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
              >
                <Search size={18} className="text-gray-400" />
              </button>
            </form>
          </div>
        )}

        {/* Barra búsqueda móvil */}
        {isSearchOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-black transition-colors"
                autoFocus
              />
              <button
                type="submit"
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
              >
                <Search size={18} className="text-gray-400" />
              </button>
            </form>
          </div>
        )}

        {/* Menú móvil */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-3">
              <Link
                to="/home"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-md font-extrabold font-rubik text-black uppercase tracking-wide py-2"
              >
                Home
              </Link>
              <Link
                to="/shop"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-md font-extrabold font-rubik text-black uppercase tracking-wide py-2"
              >
                Shop
              </Link>
              <Link
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-md font-extrabold font-rubik text-black uppercase tracking-wide py-2"
              >
                About Us
              </Link>
              <Link
                to="/favoritos"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between text-md font-extrabold font-rubik text-black uppercase tracking-wide py-2"
              >
                <span>Favorites</span>
                {resolvedFavoriteCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                    {resolvedFavoriteCount}
                  </span>
                )}
              </Link>
              <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#232321] hover:bg-[#4A69E2] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider transition-colors"
                      >
                        <Shield size={16} />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <Link
                      to="/perfil"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider transition-colors"
                    >
                      <User size={16} />
                      <span>My Profile</span>
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#232321] hover:bg-[#4A69E2] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider transition-colors"
                  >
                    <LogIn size={16} />
                    <span>Login</span>
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
