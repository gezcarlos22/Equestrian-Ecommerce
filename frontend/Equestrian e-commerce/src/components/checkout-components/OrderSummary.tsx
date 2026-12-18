import React from 'react';
import { Tag, Truck } from 'lucide-react';
import Product, { type ProductProps } from '../checkout-components/ProductCheckout';

interface OrderSummaryProps {
  products?: ProductProps[];
  deliveryCost?: number;
  discount?: number;
  className?: string;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  products = [
    {
      id: '1',
      name: 'PRODUCT',
      description: 'Description Description',
      size: 'XS',
      quantity: 1,
      price: 95.50
    },
    {
      id: '2',
      name: 'PRODUCT',
      description: 'Description Description',
      size: 'L',
      quantity: 1,
      price: 95.50
    }
  ],
  deliveryCost = 9.99,
  discount = 0,
  className = ''
}) => {
  const subtotal = products.reduce((acc, product) => acc + (product.price * product.quantity), 0);
  const totalItems = products.reduce((acc, product) => acc + product.quantity, 0);
  const total = Math.max(0, subtotal + deliveryCost - discount);

  return (
    <div className={`sticky top-32 ${className}`} style={{ position: 'sticky', top: '8rem' }}>
      <div className="bg-white rounded-2xl p-6 w-full">
        <h2 className="text-2xl font-bold font-rubik mb-6">Order Summary</h2>
        
        {/* Resto del contenido igual */}
        <div className="space-y-4 mb-6">
          <div className="flex justify-between items-center py-2">
            <span className="text-sm font-open-sans text-gray-600">
              {totalItems} ITEM{totalItems !== 1 ? 'S' : ''}
            </span>
            <span className="text-lg font-bold font-rubik">${subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <Truck size={18} className="text-gray-500" />
              <span className="text-sm font-open-sans text-gray-600">Delivery</span>
            </div>
            <span className="text-base font-semibold font-rubik">${deliveryCost.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <Tag size={18} className="text-gray-500" />
              <span className="text-sm font-open-sans text-gray-600">Discount</span>
            </div>
            <span className="text-base font-semibold font-rubik text-red-500">
              {discount > 0 ? `-$${discount.toFixed(2)}` : '-'}
            </span>
          </div>

          <div className="flex justify-between items-center py-3 border-t-2 border-gray-200 mt-2">
            <span className="text-base font-bold font-rubik">Total</span>
            <span className="text-xl font-bold text-blue font-rubik">${total.toFixed(2)}</span>
          </div>
        </div>

        <h3 className="text-xl font-bold font-rubik mb-4">Order Details</h3>

        <div className="space-y-4">
          {products.map((product) => (
            <Product
              key={product.id}
              id={product.id}
              name={product.name}
              description={product.description}
              size={product.size}
              quantity={product.quantity}
              price={product.price}
              image={product.image}
            />
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 md:hidden">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Delivery</span>
              <span>${deliveryCost.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-red-500">
                <span>Discount</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;