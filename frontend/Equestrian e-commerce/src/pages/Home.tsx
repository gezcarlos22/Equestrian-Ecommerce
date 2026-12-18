import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmailSubscription from '../components/cart-components/EmailSubscription';
import CategoriesCarousel from '../components/home-components/CategoriesCarousel';
import FeatureCards from '../components/home-components/FeatureCards';
import Hero, { type HeroSlide } from '../components/home-components/Hero';
import NewDrops from '../components/home-components/NewDrops';
import GenericPromoCarousel from '../components/home-components/PromoCarousel';
import ReviewsSection from '../components/home-components/ReviewsSection';
import { useProducts } from '../context/ProductsContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../lib/api';
import type { Product } from '../data/products';

interface ApiBanner {
  id: string; placement: string; subtitle: string; title: string;
  description: string; button_text: string; image: string;
  active: boolean; sort_order: number;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { products: ctxProducts } = useProducts();
  const { settings, banners: ctxBanners } = useSiteConfig();

  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [apiBanners,  setApiBanners]  = useState<ApiBanner[] | null>(null);

  useEffect(() => {
    api.get<Product[]>('/products?limit=50')
      .then(setApiProducts)
      .catch(() => { /* fallback to context */ });

    api.get<ApiBanner[]>('/campaigns/banners?active=true')
      .then(setApiBanners)
      .catch(() => { /* fallback to context */ });
  }, []);

  const products = apiProducts ?? ctxProducts;

  const saleProducts     = products.filter(p => p.badge === 'Sale');
  const trendingProducts = products.filter(p => p.badge === 'Trending');

  // Hero slides from context (editable via admin)
  const heroSlides: HeroSlide[] = settings.homeHeroSlides.map(slide => ({
    id: slide.id,
    subtitle: slide.subtitle,
    title: slide.title,
    description: slide.description,
    buttonText: slide.buttonText,
    image: slide.image,
    buttonClassName: slide.buttonColor,
  }));

  // Banners: normalise API shape → context shape
  const activeBanners = apiBanners
    ? apiBanners
        .filter(b => b.active)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(b => ({
          id: b.id, placement: b.placement as 'shop-banner' | 'home-sale' | 'home-trending' | 'promo-strip',
          subtitle: b.subtitle, title: b.title, description: b.description,
          buttonText: b.button_text, image: b.image, active: b.active, order: b.sort_order,
        }))
    : [...ctxBanners].filter(b => b.active).sort((a, b) => a.order - b.order);

  const saleBanner     = activeBanners.find(b => b.placement === 'home-sale');
  const trendingBanner = activeBanners.find(b => b.placement === 'home-trending');
  const promoStrips    = activeBanners.filter(b => b.placement === 'promo-strip');

  return (
    <div className="w-full flex flex-col">
      <Hero slides={heroSlides} onActionClick={() => navigate('/shop')} />
      <FeatureCards />

      {promoStrips.map(strip => (
        <div key={strip.id} className="w-full max-w-7xl mx-auto px-4 sm:px-6 my-4">
          <div className="relative w-full h-56 md:h-64 rounded-3xl overflow-hidden shadow-md">
            <img src={strip.image} alt={strip.title} className="w-full h-full object-cover object-center" />
            <div className="absolute inset-0 bg-black/45" />
            <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12 text-white gap-2">
              <span className="text-xs sm:text-sm uppercase tracking-wider text-white/85 font-rubik font-bold">{strip.subtitle}</span>
              <h2 className="text-2xl sm:text-4xl font-black font-rubik uppercase">{strip.title}</h2>
              <p className="text-xs sm:text-sm text-white/85 max-w-lg font-open-sans">{strip.description}</p>
              <div>
                <button type="button" onClick={() => navigate('/shop')}
                  className="mt-2 px-6 py-2.5 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer">
                  {strip.buttonText}
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      <NewDrops />
      <CategoriesCarousel />

      {saleBanner && (
        <GenericPromoCarousel
          bannerPosition="left"
          bannerImage={saleBanner.image}
          title={saleBanner.title}
          description={saleBanner.description}
          buttonText={saleBanner.buttonText}
          buttonClassName="bg-[#2ecc71] hover:bg-[#27ae60]"
          products={saleProducts}
          onButtonClick={() => navigate('/shop')}
        />
      )}

      {trendingBanner && (
        <GenericPromoCarousel
          bannerPosition="right"
          bannerImage={trendingBanner.image}
          title={trendingBanner.title}
          description={trendingBanner.description}
          buttonText={trendingBanner.buttonText}
          buttonClassName="bg-[#ff4444] hover:bg-[#e63939]"
          products={trendingProducts}
          onButtonClick={() => navigate('/shop')}
        />
      )}

      <ReviewsSection onSeeAllClick={() => navigate('/about')} />
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:pt-8">
        <EmailSubscription />
      </div>
    </div>
  );
}
