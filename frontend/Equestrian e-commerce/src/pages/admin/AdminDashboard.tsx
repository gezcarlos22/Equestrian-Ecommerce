import { useMemo, useState } from "react";
import { ArrowUp, Calendar, MoreVertical, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../../context/OrdersContext";
import { useProducts } from "../../context/ProductsContext";
import OrderStatusBadge from "../../components/admin-components/OrderStatusBadge";

type TimeRange = "WEEKLY" | "MONTHLY" | "YEARLY";

const CHART_SERIES: Record<
  TimeRange,
  { labels: string[]; values: number[]; path: string; areaPath: string }
> = {
  WEEKLY: {
    labels: ["MON", "TUE", "WED", "THU", "FRI", "SAT"],
    values: [90, 140, 120, 210, 260, 340],
    path: "M 0 140 C 40 130, 80 105, 110 115 C 150 125, 190 70, 230 65 C 280 60, 330 35, 390 15",
    areaPath:
      "M 0 140 C 40 130, 80 105, 110 115 C 150 125, 190 70, 230 65 C 280 60, 330 35, 390 15 L 390 175 L 0 175 Z",
  },
  MONTHLY: {
    labels: ["JUL", "AUG", "SEP", "OCT", "NOV", "DEC"],
    values: [45, 50, 55, 85, 65, 360],
    path: "M 0 150 C 60 148, 120 145, 175 135 C 225 126, 260 155, 305 128 C 340 106, 365 50, 390 14",
    areaPath:
      "M 0 150 C 60 148, 120 145, 175 135 C 225 126, 260 155, 305 128 C 340 106, 365 50, 390 14 L 390 175 L 0 175 Z",
  },
  YEARLY: {
    labels: ["2021", "2022", "2023", "2024", "2025", "2026"],
    values: [110, 165, 220, 250, 310, 390],
    path: "M 0 142 C 70 125, 130 105, 195 85 C 255 68, 320 45, 390 12",
    areaPath:
      "M 0 142 C 70 125, 130 105, 195 85 C 255 68, 320 45, 390 12 L 390 175 L 0 175 Z",
  },
};

export default function AdminDashboard() {
  const { orders } = useOrders();
  const { products } = useProducts();
  const navigate = useNavigate();

  const [timeRange, setTimeRange] = useState<TimeRange>("MONTHLY");
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

  const kpis = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const activeOrders = orders.filter((o) => o.status === "Pending");
    const activeRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const deliveredOrders = orders.filter((o) => o.status === "Delivered");
    const deliveredRevenue = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

    return [
      {
        title: "Total Orders",
        value: `$${totalRevenue.toFixed(2)}`,
        subtitle: `${orders.length} total orders`,
        growth: "34.7%",
      },
      {
        title: "Active Orders",
        value: `$${activeRevenue.toFixed(2)}`,
        subtitle: `${activeOrders.length} pending orders`,
        growth: "18.2%",
      },
      {
        title: "Shipped Orders",
        value: `$${deliveredRevenue.toFixed(2)}`,
        subtitle: `${deliveredOrders.length} delivered`,
        growth: "29.4%",
      },
    ];
  }, [orders]);

  const bestSellers = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0))
      .slice(0, 3);
  }, [products]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);
  const chart = CHART_SERIES[timeRange];

  const toggleOrderSelection = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Dashboard
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Dashboard
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-neutral-200 text-xs font-open-sans font-medium text-[#232321] self-start sm:self-auto">
          <Calendar size={15} className="text-neutral-600" />
          <span>Feb 01, 2026 - Feb 20, 2026</span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className="bg-white rounded-2xl p-5 shadow-xs border border-neutral-200/60 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-rubik font-bold text-[#232321]">
                {kpi.title}
              </span>
              <MoreVertical size={16} className="text-neutral-400" />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#4A69E2] text-white flex items-center justify-center shrink-0">
                  <ShoppingBag size={18} />
                </div>
                <span className="text-xl font-extrabold font-rubik text-[#232321]">
                  {kpi.value}
                </span>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-0.5 text-xs font-rubik font-bold text-[#232321]">
                  <ArrowUp size={13} className="text-[#4A69E2]" />
                  {kpi.growth}
                </span>
                <p className="text-[11px] font-open-sans text-neutral-500">
                  {kpi.subtitle}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Sale Graph & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sale Graph */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Sale Graph
            </h2>

            <div className="flex items-center gap-2">
              {(["WEEKLY", "MONTHLY", "YEARLY"] as TimeRange[]).map((range) => {
                const isActive = timeRange === range;
                return (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setTimeRange(range)}
                    className={`px-3.5 py-1.5 rounded-xl text-[11px] font-rubik font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#232321] text-white border-[#232321]"
                        : "bg-white text-[#232321] border-neutral-300 hover:bg-neutral-100"
                    }`}
                  >
                    {range}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 items-stretch">
            <div className="flex flex-col justify-between text-[11px] font-open-sans text-neutral-500 py-2">
              <span>$400</span>
              <span>$300</span>
              <span>$200</span>
              <span>$100</span>
              <span>0</span>
            </div>

            <div className="flex-1 flex flex-col">
              <svg
                viewBox="0 0 390 175"
                className="w-full h-48 overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="saleGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4A69E2" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#4A69E2" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[30, 68, 106, 144, 175].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="390"
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                ))}

                <path d={chart.areaPath} fill="url(#saleGradient)" />
                <path
                  d={chart.path}
                  fill="none"
                  stroke="#4A69E2"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>

              <div className="flex justify-between text-xs font-rubik font-bold text-[#232321] pt-2">
                {chart.labels.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Best Sellers */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
              Best Sellers
            </h2>
            <MoreVertical size={16} className="text-neutral-400" />
          </div>

          <div className="flex flex-col gap-3.5">
            {bestSellers.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate(`/admin/products/${product.id}`)}
                className="flex items-center justify-between gap-3 text-left p-1.5 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-12 h-12 rounded-xl object-cover bg-neutral-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-rubik font-bold text-[#232321] truncate">
                      {product.name}
                    </p>
                    <p className="text-[11px] font-open-sans text-neutral-500">
                      ${product.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-rubik font-extrabold text-[#232321]">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-[11px] font-open-sans text-neutral-500">
                    {product.salesCount ?? 0} sales
                  </p>
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="w-fit px-5 py-2.5 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            REPORT
          </button>
        </div>
      </div>

      {/* Bottom Row: Recent Orders */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
            Recent Orders
          </h2>
          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="text-xs font-rubik font-bold text-[#4A69E2] hover:underline uppercase tracking-wider cursor-pointer"
          >
            See All
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                <th className="py-3 pr-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      recentOrders.length > 0 &&
                      selectedOrderIds.length === recentOrders.length
                    }
                    onChange={(e) =>
                      setSelectedOrderIds(
                        e.target.checked ? recentOrders.map((o) => o.id) : []
                      )
                    }
                    className="w-4 h-4 rounded border-neutral-300 accent-[#4A69E2]"
                  />
                </th>
                <th className="py-3 px-2">Product</th>
                <th className="py-3 px-2">Order ID</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Customer Name</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
              {recentOrders.map((order) => {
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
                        checked={selectedOrderIds.includes(order.id)}
                        onChange={() => toggleOrderSelection(order.id)}
                        className="w-4 h-4 rounded border-neutral-300 accent-[#4A69E2]"
                      />
                    </td>
                    <td className="py-3.5 px-2 font-medium text-[#232321]">
                      {firstItem?.productName ?? "Equestrian Gear"}
                      {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
                    </td>
                    <td className="py-3.5 px-2 text-neutral-600">#{order.id}</td>
                    <td className="py-3.5 px-2 text-neutral-600">{order.date}</td>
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
    </div>
  );
}
