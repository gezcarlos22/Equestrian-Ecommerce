import { useMemo, useState } from "react";
import { CreditCard, Landmark, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOrders, type OrderStatus } from "../../context/OrdersContext";
import { useSiteConfig } from "../../context/SiteConfigContext";
import OrderStatusBadge from "../../components/admin-components/OrderStatusBadge";
import { useAdminApi } from "../../hooks/useAdminApi";

export default function AdminPayments() {
  const { orders } = useOrders();
  const { paymentMethods } = useSiteConfig();
  const { apiTogglePaymentMethod } = useAdminApi();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [methodFilter, setMethodFilter] = useState<string>("ALL");

  const totals = useMemo(() => {
    const gross = orders.reduce((sum, o) => sum + o.total, 0);
    const settled = orders
      .filter((o) => o.status === "Delivered")
      .reduce((sum, o) => sum + o.total, 0);
    const pending = orders
      .filter((o) => o.status === "Pending")
      .reduce((sum, o) => sum + o.total, 0);
    const refunded = orders
      .filter((o) => o.status === "Canceled")
      .reduce((sum, o) => sum + o.total, 0);

    return { gross, settled, pending, refunded };
  }, [orders]);

  const filteredTransactions = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (methodFilter !== "ALL" && order.paymentMethod !== methodFilter) return false;
      return true;
    });
  }, [orders, statusFilter, methodFilter]);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
          Payments &amp; Transactions
        </h1>
        <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
          Home &gt; Payment
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60">
          <p className="text-xs font-rubik font-bold uppercase text-neutral-500">
            Gross Volume
          </p>
          <p className="text-2xl font-extrabold font-rubik text-[#232321] mt-1">
            ${totals.gross.toFixed(2)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60">
          <p className="text-xs font-rubik font-bold uppercase text-neutral-500">
            Settled / Paid
          </p>
          <p className="text-2xl font-extrabold font-rubik text-[#4A69E2] mt-1">
            ${totals.settled.toFixed(2)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60">
          <p className="text-xs font-rubik font-bold uppercase text-neutral-500">
            Pending Capture
          </p>
          <p className="text-2xl font-extrabold font-rubik text-[#FFA52F] mt-1">
            ${totals.pending.toFixed(2)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60">
          <p className="text-xs font-rubik font-bold uppercase text-neutral-500">
            Canceled / Voided
          </p>
          <p className="text-2xl font-extrabold font-rubik text-red-600 mt-1">
            ${totals.refunded.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Configured Payment Methods */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
            Configured Checkout Gateways
          </h2>
          <span className="text-xs font-open-sans text-neutral-500">
            Enabled methods appear live in customer Checkout
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {paymentMethods.map((method) => {
            const Icon =
              method.id === "credit"
                ? CreditCard
                : method.id === "paypal"
                ? Wallet
                : Landmark;
            const enabledCount = paymentMethods.filter((m) => m.enabled).length;
            const disableToggle = method.enabled && enabledCount <= 1;

            return (
              <div
                key={method.id}
                className="border border-neutral-200 rounded-2xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#4A69E2]/10 text-[#4A69E2] flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold font-rubik text-[#232321]">
                        {method.name}
                      </h3>
                      <p className="text-[11px] font-open-sans text-neutral-500">
                        Fee: {method.processingFee}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={disableToggle}
                    onClick={() => apiTogglePaymentMethod(method.id as 'credit' | 'paypal' | 'bank')}
                    className={`px-3 py-1 rounded-xl text-[11px] font-rubik font-bold uppercase cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      method.enabled
                        ? "bg-green-100 text-green-700"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {method.enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>

                <p className="text-xs font-open-sans text-neutral-600">
                  {method.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transactions History */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
            Transaction History ({filteredTransactions.length})
          </h2>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | OrderStatus)}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-rubik font-bold text-[#232321] bg-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Delivered">Paid / Delivered</option>
              <option value="Pending">Pending</option>
              <option value="Canceled">Canceled</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-rubik font-bold text-[#232321] bg-white focus:outline-none"
            >
              <option value="ALL">All Methods</option>
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                <th className="py-3 pr-2">Transaction / Order</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Customer</th>
                <th className="py-3 px-2">Method</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
              {filteredTransactions.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => navigate(`/admin/orders/${order.id}`)}
                  className="hover:bg-neutral-50 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 pr-2 font-rubik font-bold text-[#232321]">
                    TXN-{order.id}
                  </td>
                  <td className="py-3.5 px-2 text-neutral-600">{order.date}</td>
                  <td className="py-3.5 px-2 text-[#232321]">{order.customerName}</td>
                  <td className="py-3.5 px-2 text-neutral-600">{order.paymentMethod}</td>
                  <td className="py-3.5 px-2">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3.5 pl-2 text-right font-rubik font-bold text-[#232321]">
                    ${order.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
