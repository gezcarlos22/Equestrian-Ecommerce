import ReviewCard from "./ReviewCard";
import { useSiteConfig } from "../../context/SiteConfigContext";

interface ReviewsSectionProps {
  onSeeAllClick?: () => void;
}

export default function ReviewsSection({ onSeeAllClick }: ReviewsSectionProps) {
  const { reviews } = useSiteConfig();
  const approvedReviews = reviews.filter((r) => r.status === "approved").slice(0, 3);

  return (
    <section className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        <div className="flex justify-between items-center">
          <h2 className="text-4xl md:text-5xl font-black text-neutral-800 uppercase tracking-tight">
            Reviews
          </h2>

          <button
            onClick={onSeeAllClick}
            className="bg-[#4e6be6] hover:bg-[#3d59cd] text-white text-xs md:text-sm font-bold uppercase tracking-wider px-6 py-3 rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
          >
            See All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedReviews.map((review) => (
            <div key={review.id} className="h-full">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
