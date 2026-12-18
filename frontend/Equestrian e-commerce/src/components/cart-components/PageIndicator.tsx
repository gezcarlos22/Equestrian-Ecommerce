interface PageIndicatorProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (index: number) => void;
}

export default function PageIndicator({ totalPages, currentPage, onPageChange }: PageIndicatorProps) {
  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: totalPages }, (_, index) => (
        <button
          key={index}
          onClick={() => onPageChange(index)}
          className={`
            h-1.5 rounded-full transition-all duration-300
            ${currentPage === index 
              ? 'w-8 bg-blue' 
              : 'w-4 bg-gray-300 hover:bg-gray-400'
            }
          `}
        />
      ))}
    </div>
  );
}