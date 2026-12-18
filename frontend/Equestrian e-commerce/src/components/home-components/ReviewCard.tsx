export interface ReviewType {
  id: number | string;
  title: string;
  comment: string;
  rating: number;
  userName: string;
  userAvatar: string;
  productImage: string;
  adminReply?: string;
}

interface ReviewCardProps {
  review: ReviewType;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <svg
        key={index}
        className={`w-4 h-4 ${index < Math.floor(rating) ? "text-[#f39c12]" : "text-neutral-300"}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xs border border-neutral-100 flex flex-col h-full">
      <div className="p-6 flex flex-col justify-between flex-grow gap-4">
        <div className="flex justify-between items-start gap-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-bold text-neutral-800 tracking-tight leading-tight">
              {review.title}
            </h3>
            <p className="text-sm text-neutral-500 font-medium leading-relaxed max-w-[90%]">
              {review.comment}
            </p>
          </div>

          <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-neutral-100">
            <img
              src={review.userAvatar}
              alt={review.userName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {review.adminReply && (
          <div className="bg-neutral-50 border border-neutral-200/70 rounded-xl px-3 py-2 text-xs text-neutral-600">
            <span className="font-bold text-[#4A69E2]">Store Reply: </span>
            {review.adminReply}
          </div>
        )}

        <div className="flex items-center gap-1.5 mt-auto">
          <div className="flex gap-0.5">{renderStars(review.rating)}</div>
          <span className="text-sm font-bold text-neutral-800 ml-1">
            {review.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="h-[260px] w-full overflow-hidden">
        <img
          src={review.productImage}
          alt="Product reviewed"
          className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
        />
      </div>
    </div>
  );
}
