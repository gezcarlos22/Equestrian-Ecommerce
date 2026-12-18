import ContactDetails from "../components/checkout-components/ContactDetails";
import type { ProductProps } from "../components/checkout-components/ProductCheckout";
import OrderSummary from "../components/checkout-components/OrderSummary";
import { useCart } from "../context/CartContext";

const CheckoutPage = () => {
  const { items, deliveryCost, discountAmount } = useCart();

  const checkoutProducts: ProductProps[] = items.map((item) => ({
    id: `${item.productId}-${item.size}-${item.color}`,
    name: item.product.name,
    description: item.product.shortDescription,
    size: item.size,
    quantity: item.quantity,
    price: item.product.price,
    image: item.product.image,
  }));

  return (
    <main className="mx-auto px-4 sm:px-6 lg:pt-8 bg-background min-h-screen overflow-x-hidden">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 lg:items-start">
        <div className="w-full lg:flex-1">
          <ContactDetails />
        </div>
        <div className="w-full lg:w-[380px] xl:w-[420px]">
          <OrderSummary
            products={checkoutProducts}
            deliveryCost={deliveryCost}
            discount={discountAmount}
          />
        </div>
      </div>
    </main>
  );
};

export default CheckoutPage;
