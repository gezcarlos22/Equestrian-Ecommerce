import { useRef, useState } from "react";
import ReviewCard from "../home-components/ReviewCard";
import NavButton from "../cart-components/NavButton";
import PageIndicator from "../cart-components/PageIndicator";
import { useSiteConfig } from "../../context/SiteConfigContext";

const REVIEWS_PER_PAGE = 6;

/**
 * Paginated 3x2 grid of approved customer reviews synced with SiteConfigContext.
 */
export default function AboutReviewsSection() {
  const { reviews } = useSiteConfig();
  const approvedReviews = reviews.filter((r) => r.status === "approved");

  const [currentPage, setCurrentPage] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const totalPages = Math.max(1, Math.ceil(approvedReviews.length / REVIEWS_PER_PAGE));
  const safePage = currentPage >= totalPages ? 0 : currentPage;
  const visibleReviews = approvedReviews.slice(
    safePage * REVIEWS_PER_PAGE,
    (safePage + 1) * REVIEWS_PER_PAGE
  );

  const handlePageChange = (pageIndex: number) => {
    setCurrentPage(pageIndex);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  if (approvedReviews.length === 0) return null;

  return (
    <section ref={sectionRef} className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-8 sm:gap-10">
        <div className="flex justify-between items-center">
          <h2 className="text-4xl md:text-5xl font-black text-neutral-900 uppercase tracking-tight font-rubik">
            REVIEWS
          </h2>

          <div className="flex gap-2">
            <NavButton
              direction="left"
              onClick={() => handlePageChange(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
            />
            <NavButton
              direction="right"
              onClick={() => handlePageChange(Math.min(totalPages - 1, safePage + 1))}
              disabled={safePage === totalPages - 1}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReviews.map((review) => (
            <div key={review.id} className="h-full">
              <ReviewCard review={review} />
            </div>
          ))}
        </div>

        <div className="pt-2">
          <PageIndicator
            totalPages={totalPages}
            currentPage={safePage}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </section>
  );
}
