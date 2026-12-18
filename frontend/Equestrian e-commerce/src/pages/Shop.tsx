import { useEffect, useState } from 'react';
import EmailSubscription from '../components/cart-components/EmailSubscription';
import LikeCarousel from '../components/cart-components/LikeCarousel';
import BanerShop from '../components/shop-components/BanerShop';
import ShopProducts from '../components/shop-components/ShopProducts';
import { useProducts } from '../context/ProductsContext';
import { api } from '../lib/api';
import type { Product } from '../data/products';

export default function ShopPage() {
  const { products: ctxProducts } = useProducts();
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get<Product[]>('/products?limit=100')
      .then(data => setApiProducts(data))
      .catch(() => { /* fallback to context */ })
      .finally(() => setLoading(false));
  }, []);

  // Merge: API products take precedence; fall back to context while loading
  const products = apiProducts ?? ctxProducts;

  return (
    <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <BanerShop />
        <ShopProducts apiProducts={loading ? undefined : products} />
        <LikeCarousel />
        <EmailSubscription />
      </div>
    </main>
  );
}
