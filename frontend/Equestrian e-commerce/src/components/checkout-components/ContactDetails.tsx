import { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useOrders } from '../../context/OrdersContext';
import { useProducts } from '../../context/ProductsContext';
import { useSiteConfig } from '../../context/SiteConfigContext';

const inputCls =
  'w-full px-4 py-3 border border-gray-500 rounded-xl text-sm font-open-sans focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors';

const ContactDetails = () => {
  const { user } = useAuth();
  const { items, subtotal, deliveryCost, discountAmount, promoCode, clearCart } = useCart();
  const { createOrder } = useOrders();
  const { recordSale } = useProducts();
  const { paymentMethods, incrementCouponUsage } = useSiteConfig();
  const enabledPaymentMethods = paymentMethods.filter((m) => m.enabled);

  const [email, setEmail] = useState(user?.email ?? '');
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [country, setCountry] = useState(user?.country ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [postalCode, setPostalCode] = useState(user?.postalCode ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saveInfo, setSaveInfo] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState('standard');
  const [selectedPayment, setSelectedPayment] = useState('credit');
  const [cardNumber, setCardNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  const [billingSameAsDelivery, setBillingSameAsDelivery] = useState(true);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [receiveEmails, setReceiveEmails] = useState(true);

  const handleCompleteOrder = () => {
    if (items.length === 0) { setCheckoutError('Your cart is empty.'); return; }
    if (!email.trim() || !firstName.trim() || !lastName.trim() || !address.trim()) {
      setCheckoutError('Please complete your email, name, and shipping address.');
      return;
    }
    setCheckoutError('');
    const paymentLabel =
      selectedPayment === 'paypal' ? 'PayPal' :
      selectedPayment === 'bank'   ? 'Bank Transfer' : 'Credit Card';

    createOrder({
      customerName: `${firstName.trim()} ${lastName.trim()}`,
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: `${address.trim()}${city ? `, ${city.trim()}` : ''}${postalCode ? ` ${postalCode.trim()}` : ''}${country ? `, ${country.trim()}` : ''}`,
      paymentMethod: paymentLabel,
      shippingMethod: selectedDelivery === 'store' ? 'Collect in store' : 'Standard Delivery',
      items: items.map((item) => ({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.image,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.product.price,
        total: item.lineTotal,
      })),
      subtotal,
      discount: discountAmount,
      deliveryCost,
    });

    recordSale(items.map((item) => ({ productId: item.productId, size: item.size, quantity: item.quantity })));
    if (promoCode) incrementCouponUsage(promoCode);
    clearCart();
    setOrderCompleted(true);
  };

  if (orderCompleted) {
    return (
      <div className="max-w-2xl mx-auto w-full bg-white rounded-3xl p-8 sm:p-10 shadow-sm text-center flex flex-col items-center gap-4">
        <CheckCircle2 size={48} className="text-green-600" />
        <h2 className="text-2xl sm:text-3xl font-extrabold font-rubik text-[#232321] uppercase">Order Confirmed!</h2>
        <p className="text-sm sm:text-base font-open-sans text-neutral-600 max-w-md">
          Thank you, {firstName}. Your equestrian order is confirmed and a receipt has been sent to{' '}
          <span className="font-semibold text-[#232321]">{email}</span>.
        </p>
        <div className="flex flex-wrap gap-3 mt-2 justify-center">
          <Link to="/shop" className="px-6 py-3 bg-[#4A69E2] hover:bg-[#3b59d4] text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors">
            Continue Shopping
          </Link>
          <Link to="/perfil" className="px-6 py-3 bg-[#232321] hover:bg-neutral-800 text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors">
            View Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">

      {/* Contact Details */}
      <div className="mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold font-rubik mb-2">Contact Details</h2>
        <p className="text-sm font-open-sans font-medium text-black mb-4">
          We will use these details to keep you informed about your delivery.
        </p>
        <div>
          <label className="block text-sm font-open-sans font-medium text-gray-700 mb-1">Email</label>
          <input type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </div>
      </div>

      {/* Shipping Address */}
      <div className="mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold font-rubik mb-4 sm:mb-6">Shipping Address</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="First Name*" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputCls} />
            <input type="text" placeholder="Last Name*" value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputCls} />
          </div>
          <input type="text" placeholder="Country / Region*" value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} />
          <div>
            <input type="text" placeholder="Find Delivery Address*" value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
            <p className="text-xs text-gray-600 mt-1 ml-1">Start typing your street address or zip code for suggestion</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="City*" value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
            <input type="text" placeholder="Postal Code*" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className={inputCls} />
          </div>
          <div>
            <input type="tel" placeholder="Phone Number*" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
            <p className="text-xs text-gray-600 mt-1 ml-1">E.g. (123) 456-7890</p>
          </div>
          <label className="flex items-center gap-3 pt-2 cursor-pointer select-none">
            <input type="checkbox" id="saveInfo" checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)} className="w-4 h-4 border-2 border-gray-500 rounded-md focus:ring-black" />
            <span className="text-sm font-open-sans font-medium text-black">Save This Info for future</span>
          </label>
        </div>
      </div>

      {/* Delivery Options */}
      <div className="mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold font-rubik mb-4">Delivery Options</h2>
        <div className="space-y-3">
          {[
            { id: 'standard', label: 'Standard Delivery', price: '$9.99', priceClass: 'text-[#4A69E2]', desc: "Enter your address to see when you'll get your order" },
            { id: 'store',    label: 'Collect in store',  price: 'Free',  priceClass: 'text-green-600', desc: 'Pay now, collect in store' },
          ].map((opt) => (
            <div
              key={opt.id}
              onClick={() => setSelectedDelivery(opt.id)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedDelivery === opt.id ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-gray-400'}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-bold font-rubik">{opt.label}</h3>
                <span className={`text-base sm:text-lg font-bold font-rubik ${opt.priceClass}`}>{opt.price}</span>
              </div>
              <p className="text-xs sm:text-sm font-open-sans text-gray-600 mt-1">{opt.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Payment */}
      <div className="mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold font-rubik mb-4">Payment</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {enabledPaymentMethods.map((method) => {
            const Icon = method.id === 'credit' ? CreditCard : method.id === 'paypal' ? Wallet : Landmark;
            const isSelected = selectedPayment === method.id;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setSelectedPayment(method.id)}
                className={`p-3 border-2 rounded-xl flex flex-col items-center gap-2 transition-all cursor-pointer ${isSelected ? 'bg-gray-50 border-black' : 'border-gray-300 hover:border-gray-400'}`}
              >
                <Icon size={24} className={isSelected ? 'text-black' : 'text-gray-500'} />
                <span className="text-xs font-open-sans font-medium text-center">{method.name}</span>
              </button>
            );
          })}
        </div>

        {selectedPayment === 'credit' && (
          <div className="space-y-4">
            <input type="text" placeholder="Card Number*" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} className={inputCls} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Expiration Date*" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} className={inputCls} />
              <input type="text" placeholder="Security Code*" value={securityCode} onChange={(e) => setSecurityCode(e.target.value)} className={inputCls} />
            </div>
            <input type="text" placeholder="Card Holder Name*" value={cardHolderName} onChange={(e) => setCardHolderName(e.target.value)} className={inputCls} />
          </div>
        )}

        <div className="space-y-3 mt-6">
          {[
            { id: 'savePaymentInfo', checked: saveInfo,               setter: setSaveInfo,               label: 'Save This Info for future' },
            { id: 'billingSame',     checked: billingSameAsDelivery,   setter: setBillingSameAsDelivery,   label: 'My billing and delivery information are the same' },
            { id: 'ageConfirm',      checked: ageConfirmed,            setter: setAgeConfirmed,            label: "I'm 13+ year old" },
          ].map((cb) => (
            <label key={cb.id} htmlFor={cb.id} className="flex items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" id={cb.id} checked={cb.checked} onChange={(e) => cb.setter(e.target.checked)} className="w-4 h-4 border-2 border-gray-500 rounded-md focus:ring-black" />
              <span className="text-sm font-open-sans font-medium text-black">{cb.label}</span>
            </label>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm font-open-sans font-medium text-black mb-3">Also want product updates with our newsletter?</p>
          <label htmlFor="receiveEmails" className="flex items-center gap-3 cursor-pointer select-none">
            <input type="checkbox" id="receiveEmails" checked={receiveEmails} onChange={(e) => setReceiveEmails(e.target.checked)} className="w-4 h-4 border-2 border-gray-500 rounded-md focus:ring-black" />
            <span className="text-sm font-open-sans font-medium text-black">Yes, I'd like to receive emails about exclusive sales and more.</span>
          </label>
        </div>
      </div>

      {checkoutError && <p className="text-sm font-medium text-red-600 mb-3">{checkoutError}</p>}

      <button
        type="button"
        onClick={handleCompleteOrder}
        className="w-full bg-[#4A69E2] hover:bg-[#3b59d4] text-white font-bold font-rubik py-4 px-6 rounded-xl transition-colors text-base sm:text-lg cursor-pointer"
      >
        REVIEW AND PAY
      </button>
    </div>
  );
};

export default ContactDetails;
