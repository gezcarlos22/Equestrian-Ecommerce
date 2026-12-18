import { Link, useParams } from "react-router-dom";
import EmailSubscription from "../components/cart-components/EmailSubscription";
import LikeCarousel from "../components/cart-components/LikeCarousel";
import ProductPreview from "../components/product-components/ProductPreview";
import { useProducts } from "../context/ProductsContext";

const ProductPage = () => {
  const { productId } = useParams<{ productId?: string }>();
  const { products, getProductByIdOrSlug } = useProducts();
  const product = productId ? getProductByIdOrSlug(productId) : products[0];

  if (!product) {
    return (
      <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background">
        <div className="max-w-7xl mx-auto py-16">
          <div className="bg-white rounded-3xl p-10 text-center shadow-sm max-w-xl mx-auto flex flex-col items-center gap-4">
            <h1 className="text-3xl font-extrabold font-rubik text-black uppercase">
              Product Not Found
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 font-open-sans">
              We couldn&apos;t find the product you&apos;re looking for. It may have been removed or the URL is incorrect.
            </p>
            <div className="flex flex-wrap gap-3 mt-2 justify-center">
              <Link
                to="/shop"
                className="px-6 py-3 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl font-rubik font-bold text-sm uppercase tracking-wider transition-colors"
              >
                Browse Shop
              </Link>
              <Link
                to="/home"
                className="px-6 py-3 bg-[#232321] hover:bg-neutral-800 text-white rounded-xl font-rubik font-bold text-sm uppercase tracking-wider transition-colors"
              >
                Go Home
              </Link>
            </div>
          </div>
          <LikeCarousel />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <ProductPreview key={product.id} product={product} />
        <LikeCarousel excludeProductId={product.id} />
        <EmailSubscription />
      </div>
    </main>
  );
};

export default ProductPage;
