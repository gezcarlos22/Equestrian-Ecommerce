import { useMemo, useState } from "react";
import { Check, EyeOff, MessageSquare, Star, Trash2 } from "lucide-react";
import { useSiteConfig, type ReviewStatus } from "../../context/SiteConfigContext";
import { useAdminApi } from "../../hooks/useAdminApi";

export default function AdminReviews() {
  const { reviews } = useSiteConfig();
  const { apiUpdateReviewStatus, apiReplyToReview, apiDeleteReview } = useAdminApi();

  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filteredReviews = useMemo(() => {
    if (filter === "all") return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const statusStyles: Record<ReviewStatus, string> = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-[#FFA52F]/20 text-[#b4690e]",
    hidden: "bg-neutral-200 text-neutral-600",
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
            Reviews
          </h1>
          <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
            Home &gt; Reviews
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-neutral-200/80 shadow-xs">
          {(["all", "approved", "pending", "hidden"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                filter === tab
                  ? "bg-[#4A69E2] text-white"
                  : "text-[#232321] hover:bg-neutral-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredReviews.map((review) => {
          const draft = replyDrafts[review.id] ?? review.adminReply ?? "";

          return (
            <div
              key={review.id}
              className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-neutral-200/60 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={review.productImage}
                    alt={review.productName}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-neutral-100"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold font-rubik text-[#232321] truncate">
                      {review.productName}
                    </h3>
                    <p className="text-xs font-open-sans text-neutral-500">
                      By {review.userName} · {review.date}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < Math.floor(review.rating)
                              ? "fill-[#FFA52F] text-[#FFA52F]"
                              : "fill-neutral-200 text-neutral-200"
                          }
                        />
                      ))}
                      <span className="text-xs font-bold ml-1 text-[#232321]">
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-rubik font-bold uppercase shrink-0 ${statusStyles[review.status]}`}
                >
                  {review.status}
                </span>
              </div>

              <div>
                <p className="text-sm font-rubik font-bold text-[#232321]">
                  {review.title}
                </p>
                <p className="text-xs sm:text-sm font-open-sans text-neutral-600 mt-1">
                  {review.comment}
                </p>
              </div>

              {/* Admin Reply Box */}
              <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-200/70 flex flex-col gap-2">
                <label className="text-[11px] font-rubik font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                  <MessageSquare size={13} className="text-[#4A69E2]" />
                  <span>Official Store Reply</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [review.id]: e.target.value }))
                    }
                    placeholder="Write a public response..."
                    className="flex-1 px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={() => apiReplyToReview(review.id, draft)}
                    className="px-3.5 py-2 bg-[#232321] hover:bg-black text-white rounded-xl text-[11px] font-rubik font-bold uppercase cursor-pointer"
                  >
                    Reply
                  </button>
                </div>
              </div>

              {/* Moderation Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => apiUpdateReviewStatus(review.id, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-[11px] font-rubik font-bold uppercase cursor-pointer"
                  >
                    <Check size={13} />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => apiUpdateReviewStatus(review.id, "hidden")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-neutral-300 hover:bg-neutral-100 text-[#232321] text-[11px] font-rubik font-bold uppercase cursor-pointer"
                  >
                    <EyeOff size={13} />
                    <span>Hide</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => apiDeleteReview(review.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer"
                  aria-label="Delete review"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
