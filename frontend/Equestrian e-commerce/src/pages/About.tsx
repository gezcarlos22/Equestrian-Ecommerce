import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero, { type HeroSlide } from '../components/home-components/Hero';
import AboutValuesSection from '../components/about-components/AboutValuesSection';
import ServicesSection from '../components/about-components/ServicesSection';
import SizeGuideSection from '../components/about-components/SizeGuideSection';
import AboutReviewsSection from '../components/about-components/AboutReviewsSection';
import ContactSection from '../components/about-components/ContactSection';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../lib/api';

interface ApiConfig {
  about_hero_slides?: Array<{
    id: number; subtitle: string; title: string;
    description: string; buttonText: string;
    image: string; buttonColor: string;
  }>;
  about_values?: {
    image: string;
    cards: Array<{ id: number; title: string; description: string }>;
  };
  services?: {
    title: string; image: string;
    items: Array<{ id: number; iconKey: string; title: string; description: string }>;
  };
  size_guide?: Record<string, unknown>;
  contact?: {
    title: string; headline: string;
    phone: string; email: string; address: string;
  };
  reviews?: Array<{
    id: string; title: string; comment: string; rating: number;
    user_name: string; user_avatar: string;
    product_image: string; product_name: string;
    status: string; admin_reply?: string; created_at: string;
  }>;
}

export default function AboutPage() {
  const navigate = useNavigate();
  const { settings } = useSiteConfig();
  const [apiConfig, setApiConfig] = useState<ApiConfig | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<ApiConfig>('/config'),
      api.get<ApiConfig['reviews']>('/reviews?status=approved'),
    ])
      .then(([cfg, reviews]) => setApiConfig({ ...cfg, reviews }))
      .catch(() => { /* fallback to SiteConfigContext */ });
  }, []);

  // Build hero slides — prefer API data, fall back to context
  const heroSlides: HeroSlide[] = (
    apiConfig?.about_hero_slides ?? settings.aboutHeroSlides
  ).map(slide => ({
    id: slide.id,
    subtitle: slide.subtitle,
    title: slide.title,
    description: slide.description,
    buttonText: slide.buttonText,
    image: slide.image,
    buttonClassName: slide.buttonColor,
  }));

  const handleHeroAction = (slideId: number) => {
    if (slideId === 3) {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/shop');
  };

  return (
    <div className="w-full flex flex-col">
      <Hero slides={heroSlides} onActionClick={handleHeroAction} />
      <AboutValuesSection />
      <ServicesSection />
      <SizeGuideSection />
      <AboutReviewsSection />
      <ContactSection />
    </div>
  );
}
