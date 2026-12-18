import EmailSubscription from "../components/cart-components/EmailSubscription";
import LikeCarousel from "../components/cart-components/LikeCarousel";
import ShoppingCart from "../components/cart-components/ShoppingCart";

const CartPage = () => {
  return (
    <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <ShoppingCart />
        <LikeCarousel />
        <EmailSubscription />
      </div>
    </main>
  );
};

export default CartPage;
