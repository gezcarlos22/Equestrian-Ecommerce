import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  MoreVertical,
  Printer,
  ShoppingBag,
  User,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useOrders, type OrderRecord, type OrderStatus } from "../../context/OrdersContext";
import OrderStatusBadge from "../../components/admin-components/OrderStatusBadge";

export default function AdminOrderDetails() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById } = useOrders();

  const order = orderId ? getOrderById(orderId) : undefined;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 text-center shadow-xs">
        <h2 className="text-xl font-extrabold font-rubik text-[#232321] uppercase mb-2">
          Order Not Found
        </h2>
        <p className="text-sm text-neutral-600 mb-5">
          We couldn&apos;t locate order #{orderId}.
        </p>
        <button
          type="button"
          onClick={() => navigate("/admin/orders")}
          className="px-5 py-2.5 bg-[#232321] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer"
        >
          Back to Orders List
        </button>
      </div>
    );
  }

  return <AdminOrderDetailsContent key={order.id} order={order} />;
}

function AdminOrderDetailsContent({ order }: { order: OrderRecord }) {
  const navigate = useNavigate();
  const { updateOrderStatus, updateOrderNote } = useOrders();

  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState(order.note);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    updateOrderStatus(order.id, status);
    updateOrderNote(order.id, note);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
          Orders Details
        </h1>
        <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
          Home &gt; Order List &gt; Order Details
        </p>
      </div>

      {/* Top Order Info Card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-6">
        {/* Order ID & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-lg sm:text-xl font-extrabold font-rubik text-[#232321]">
                Orders ID: #{order.id}
              </h2>
              <OrderStatusBadge status={status} variant="pill" />
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-open-sans text-neutral-600">
              <Calendar size={15} />
              <span>{order.date}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              aria-label="Order Status"
              className="bg-neutral-100 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs font-rubik font-bold text-[#232321] focus:outline-none focus:border-black cursor-pointer"
            >
              <option value="Pending">Pending</option>
              <option value="Delivered">Delivered</option>
              <option value="Canceled">Canceled</option>
            </select>

            <button
              type="button"
              onClick={() => window.print()}
              className="p-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 rounded-xl text-[#232321] cursor-pointer"
              aria-label="Print order"
            >
              <Printer size={17} />
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 bg-[#232321] hover:bg-black text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Order status and notes saved.</span>
          </div>
        )}

        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Customer */}
          <div className="border border-neutral-200 rounded-2xl p-4 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#4A69E2] text-white flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
              <div className="text-xs font-open-sans text-neutral-600 space-y-1 min-w-0">
                <h3 className="text-sm font-extrabold font-rubik text-[#232321]">
                  Customer
                </h3>
                <p className="truncate">Full Name: {order.customerName}</p>
                <p className="truncate">Email: {order.customerEmail}</p>
                <p>Phone: {order.customerPhone}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              className="w-full py-2 bg-[#232321] hover:bg-black text-white rounded-xl text-xs font-rubik font-bold cursor-pointer"
            >
              View profile
            </button>
          </div>

          {/* Order Info */}
          <div className="border border-neutral-200 rounded-2xl p-4 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#4A69E2] text-white flex items-center justify-center shrink-0">
                <ShoppingBag size={20} />
              </div>
              <div className="text-xs font-open-sans text-neutral-600 space-y-1">
                <h3 className="text-sm font-extrabold font-rubik text-[#232321]">
                  Order Info
                </h3>
                <p>Shipping: {order.shippingMethod}</p>
                <p>Payment Method: {order.paymentMethod}</p>
                <p>Status: {status}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2 bg-[#232321] hover:bg-black text-white rounded-xl text-xs font-rubik font-bold cursor-pointer"
            >
              Download info
            </button>
          </div>

          {/* Deliver to */}
          <div className="border border-neutral-200 rounded-2xl p-4 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#4A69E2] text-white flex items-center justify-center shrink-0">
                <ShoppingBag size={20} />
              </div>
              <div className="text-xs font-open-sans text-neutral-600 space-y-1">
                <h3 className="text-sm font-extrabold font-rubik text-[#232321]">
                  Deliver to
                </h3>
                <p>Address: {order.shippingAddress}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              className="w-full py-2 bg-[#232321] hover:bg-black text-white rounded-xl text-xs font-rubik font-bold cursor-pointer"
            >
              View profile
            </button>
          </div>
        </div>

        {/* Payment Info & Note */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 border border-neutral-200 rounded-2xl p-4 space-y-1.5 text-xs font-open-sans text-neutral-600">
            <h3 className="text-sm font-extrabold font-rubik text-[#232321] mb-2">
              Payment Info
            </h3>
            <p className="font-medium text-[#232321]">
              {order.paymentMethod} {order.cardLast4 ? `**** **** ${order.cardLast4}` : ""}
            </p>
            <p>Customer: {order.customerName}</p>
            <p>Phone: {order.customerPhone}</p>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <h3 className="text-sm font-extrabold font-rubik text-[#232321] mb-2">
              Note
            </h3>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Type some notes"
              className="w-full flex-1 px-4 py-3 border border-neutral-200 rounded-2xl text-xs font-open-sans text-[#232321] focus:outline-none focus:border-black resize-none"
            />
          </div>
        </div>
      </div>

      {/* Products Table Card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
            Products
          </h2>
          <MoreVertical size={16} className="text-neutral-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                <th className="py-3 px-2">Product Name</th>
                <th className="py-3 px-2">Order ID</th>
                <th className="py-3 px-2">Size</th>
                <th className="py-3 px-2">Quantity</th>
                <th className="py-3 pl-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${idx}`}>
                  <td className="py-3.5 px-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-10 h-10 rounded-xl object-cover bg-neutral-100 shrink-0"
                      />
                      <span className="font-medium text-[#232321]">
                        {item.productName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-2 text-neutral-600">#{order.id}</td>
                  <td className="py-3.5 px-2 text-neutral-600">{item.size}</td>
                  <td className="py-3.5 px-2 text-neutral-600">{item.quantity}</td>
                  <td className="py-3.5 pl-2 text-right font-rubik font-bold text-[#232321]">
                    ${item.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-6 pt-4 border-t border-neutral-200 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-xs sm:text-sm font-open-sans">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="font-bold text-[#232321]">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Tax (10%)</span>
              <span className="font-bold text-[#232321]">${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Discount</span>
              <span className="font-bold text-[#232321]">
                ${order.discount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-neutral-200 text-base font-extrabold font-rubik text-[#232321]">
              <span>Total</span>
              <span className="text-lg text-[#232321]">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
