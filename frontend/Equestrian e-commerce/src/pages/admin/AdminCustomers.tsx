import { useMemo, useState } from "react";
import { Mail, MapPin, Phone, Search, ShoppingBag, User as UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useOrders, type OrderRecord } from "../../context/OrdersContext";
import OrderStatusBadge from "../../components/admin-components/OrderStatusBadge";

interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  status: "VIP" | "Active" | "New";
  orders: OrderRecord[];
}

export default function AdminCustomers() {
  const { customers } = useAuth();
  const { orders } = useOrders();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const customerSummaries = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();

    for (const c of customers) {
      const key = c.email.toLowerCase();
      map.set(key, {
        id: c.id,
        name: `${c.firstName} ${c.lastName}`.trim(),
        email: c.email,
        phone: c.phone || "Not provided",
        address: c.address
          ? `${c.address}${c.city ? `, ${c.city}` : ""}${c.country ? `, ${c.country}` : ""}`
          : "No shipping address saved",
        ordersCount: 0,
        totalSpent: 0,
        status: "New",
        orders: [],
      });
    }

    for (const order of orders) {
      const key = order.customerEmail.toLowerCase();
      const existing = map.get(key);
      const validSpend = order.status !== "Canceled" ? order.total : 0;

      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += validSpend;
        existing.orders.push(order);
        if (existing.phone === "Not provided" && order.customerPhone) {
          existing.phone = order.customerPhone;
        }
        if (existing.address === "No shipping address saved" && order.shippingAddress) {
          existing.address = order.shippingAddress;
        }
      } else {
        map.set(key, {
          id: `cust-${key}`,
          name: order.customerName,
          email: order.customerEmail,
          phone: order.customerPhone || "Not provided",
          address: order.shippingAddress || "Not provided",
          ordersCount: 1,
          totalSpent: validSpend,
          status: "Active",
          orders: [order],
        });
      }
    }

    return Array.from(map.values()).map((entry) => ({
      ...entry,
      status:
        entry.totalSpent >= 300 || entry.ordersCount >= 2
          ? "VIP"
          : entry.ordersCount >= 1
          ? "Active"
          : "New",
    }));
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customerSummaries;
    return customerSummaries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [customerSummaries, searchQuery]);

  const selectedCustomer = useMemo(() => {
    if (filteredCustomers.length === 0) return null;
    return (
      filteredCustomers.find((c) => c.email === selectedEmail) ?? filteredCustomers[0]
    );
  }, [filteredCustomers, selectedEmail]);

  const statusStyles: Record<CustomerSummary["status"], string> = {
    VIP: "bg-[#4A69E2]/15 text-[#4A69E2]",
    Active: "bg-green-100 text-green-700",
    New: "bg-neutral-200 text-neutral-700",
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Customers
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Customers
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-open-sans text-[#232321] focus:outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Customer Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60">
          <h2 className="text-lg font-extrabold font-rubik text-[#232321] mb-4">
            Registered &amp; Buying Customers ({filteredCustomers.length})
          </h2>

          {filteredCustomers.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              No customers match your search.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-rubik font-bold text-neutral-500">
                    <th className="py-3 pr-2">Customer</th>
                    <th className="py-3 px-2">Orders</th>
                    <th className="py-3 px-2">Total Spent</th>
                    <th className="py-3 pl-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm font-open-sans">
                  {filteredCustomers.map((customer) => {
                    const isSelected = selectedCustomer?.email === customer.email;
                    return (
                      <tr
                        key={customer.id}
                        onClick={() => setSelectedEmail(customer.email)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#4A69E2]/10" : "hover:bg-neutral-50"
                        }`}
                      >
                        <td className="py-3.5 pr-2">
                          <p className="font-bold text-[#232321]">{customer.name}</p>
                          <p className="text-xs text-neutral-500">{customer.email}</p>
                        </td>
                        <td className="py-3.5 px-2 font-medium text-[#232321]">
                          {customer.ordersCount}
                        </td>
                        <td className="py-3.5 px-2 font-rubik font-bold text-[#232321]">
                          ${customer.totalSpent.toFixed(2)}
                        </td>
                        <td className="py-3.5 pl-2 text-right">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-xl text-[11px] font-rubik font-bold uppercase ${statusStyles[customer.status]}`}
                          >
                            {customer.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Customer Detail & Order History */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col gap-5">
          {selectedCustomer ? (
            <>
              <div className="flex items-center gap-3.5 pb-4 border-b border-neutral-100">
                <div className="w-12 h-12 rounded-xl bg-[#4A69E2] text-white flex items-center justify-center shrink-0">
                  <UserIcon size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold font-rubik text-[#232321] truncate">
                    {selectedCustomer.name}
                  </h3>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-rubik font-bold uppercase ${statusStyles[selectedCustomer.status]}`}
                  >
                    {selectedCustomer.status} Customer
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-open-sans text-neutral-600">
                <div className="flex items-center gap-2.5">
                  <Mail size={15} className="text-[#4A69E2] shrink-0" />
                  <span className="truncate">{selectedCustomer.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone size={15} className="text-[#4A69E2] shrink-0" />
                  <span>{selectedCustomer.phone}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-[#4A69E2] shrink-0 mt-0.5" />
                  <span>{selectedCustomer.address}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-200/70">
                  <p className="text-[11px] font-open-sans text-neutral-500">
                    Total Purchases
                  </p>
                  <p className="text-lg font-extrabold font-rubik text-[#232321]">
                    {selectedCustomer.ordersCount}
                  </p>
                </div>
                <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-200/70">
                  <p className="text-[11px] font-open-sans text-neutral-500">
                    Lifetime Value
                  </p>
                  <p className="text-lg font-extrabold font-rubik text-[#4A69E2]">
                    ${selectedCustomer.totalSpent.toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-rubik font-bold uppercase tracking-wider text-neutral-500 mb-3 flex items-center gap-1.5">
                  <ShoppingBag size={14} />
                  <span>Order History</span>
                </h4>

                {selectedCustomer.orders.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-3">
                    No orders placed yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {selectedCustomer.orders.map((ord) => (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => navigate(`/admin/orders/${ord.id}`)}
                        className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-rubik font-bold text-[#232321]">
                            Order #{ord.id}
                          </p>
                          <p className="text-[11px] text-neutral-500">{ord.date}</p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1">
                          <span className="text-xs font-rubik font-bold text-[#232321]">
                            ${ord.total.toFixed(2)}
                          </span>
                          <OrderStatusBadge status={ord.status} />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-neutral-500 text-center py-8">
              Select a customer to view details.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
