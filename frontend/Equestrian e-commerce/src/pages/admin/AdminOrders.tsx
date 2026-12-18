import { useMemo, useState } from "react";
import { Calendar, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOrders, type OrderStatus } from "../../context/OrdersContext";
import OrderStatusBadge from "../../components/admin-components/OrderStatusBadge";
import Pagination from "../../components/shop-components/Pagination";

const ORDERS_PER_PAGE = 8;

export default function AdminOrders() {
  const { orders, bulkUpdateOrderStatus } = useOrders();
  const navigate = useNavigate();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<"" | OrderStatus>("");
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(orders.length / ORDERS_PER_PAGE));
  const safePage = currentPage > totalPages ? 1 : currentPage;

  const visibleOrders = useMemo(() => {
    const start = (safePage - 1) * ORDERS_PER_PAGE;
    return orders.slice(start, start + ORDERS_PER_PAGE);
  }, [orders, safePage]);

  const toggleSelection = (orderId: string) => {
    setSelectedIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const handleBulkStatusChange = (statusValue: string) => {
    if (!statusValue) return;
    const status = statusValue as OrderStatus;
    setBulkStatus(status);
    if (selectedIds.length > 0) {
      bulkUpdateOrderStatus(selectedIds, status);
      setSelectedIds([]);
      setBulkStatus("");
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Orders List
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Order List
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-neutral-200 text-xs font-open-sans font-medium text-[#232321]">
            <Calendar size={15} className="text-neutral-600" />
            <span>Feb 01, 2026 - Feb 20, 2026</span>
          </div>

          <select
            value={bulkStatus}
            onChange={(e) => handleBulkStatusChange(e.target.value)}
            disabled={selectedIds.length === 0}
            aria-label="Change Status"
            className="bg-white border border-neutral-200 rounded-xl px-4 py-2 text-xs font-rubik font-bold text-[#232321] focus:outline-none focus:border-black disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            <option value="">
              {selectedIds.length > 0
                ? `Change Status (${selectedIds.length})`
                : "Change Status"}
            </option>
            <option value="Pending">Pending</option>
            <option value="Delivered">Delivered</option>
            <option value="Canceled">Canceled</option>
          </select>
        </div>
      </div>

      {/* Recent Purchases Table Card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
            Recent Purchases
          </h2>
          <MoreVertical size={16} className="text-neutral-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                <th className="py-3 pr-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      visibleOrders.length > 0 &&
                      visibleOrders.every((o) => selectedIds.includes(o.id))
                    }
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked ? visibleOrders.map((o) => o.id) : []
                      )
                    }
                    className="w-4 h-4 rounded border-neutral-300 accent-[#4A69E2]"
                  />
                </th>
                <th className="py-3 px-2">Product</th>
                <th className="py-3 px-2">Order ID</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Payment Method</th>
                <th className="py-3 px-2">Customer Name</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
              {visibleOrders.map((order) => {
                const firstItem = order.items[0];
                return (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                    className="hover:bg-neutral-50 cursor-pointer transition-colors"
                  >
                    <td
                      className="py-3.5 pr-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={() => toggleSelection(order.id)}
                        className="w-4 h-4 rounded border-neutral-300 accent-[#4A69E2]"
                      />
                    </td>
                    <td className="py-3.5 px-2 font-medium text-[#232321]">
                      {firstItem?.productName ?? "Equestrian Order"}
                      {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
                    </td>
                    <td className="py-3.5 px-2 text-neutral-600">#{order.id}</td>
                    <td className="py-3.5 px-2 text-neutral-600">{order.date}</td>
                    <td className="py-3.5 px-2 text-neutral-600">{order.paymentMethod}</td>
                    <td className="py-3.5 px-2 font-medium text-[#232321]">
                      {order.customerName}
                    </td>
                    <td className="py-3.5 px-2">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 pl-2 text-right font-rubik font-bold text-[#232321]">
                      ${order.total.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
