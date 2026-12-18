import type { OrderStatus } from "../../context/OrdersContext";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  variant?: "dot" | "pill";
}

const STATUS_DOT_STYLES: Record<OrderStatus, string> = {
  Delivered: "bg-[#4A69E2]",
  Pending: "bg-[#FFA52F]",
  Canceled: "bg-[#FF383C]",
};

const STATUS_PILL_STYLES: Record<OrderStatus, string> = {
  Delivered: "bg-[#4A69E2]/15 text-[#4A69E2]",
  Pending: "bg-[#FFA52F]/20 text-[#b4690e]",
  Canceled: "bg-[#FF383C]/15 text-[#FF383C]",
};

export default function OrderStatusBadge({
  status,
  variant = "dot",
}: OrderStatusBadgeProps) {
  if (variant === "pill") {
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-rubik font-bold uppercase tracking-wider ${STATUS_PILL_STYLES[status]}`}
      >
        {status}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#232321]">
      <span className={`w-2 h-2 rounded-full ${STATUS_DOT_STYLES[status]}`} />
      {status}
    </span>
  );
}
