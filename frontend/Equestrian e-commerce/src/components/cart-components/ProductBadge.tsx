interface ProductBadgeProps {
  type: string;
}

export default function ProductBadge({ type }: ProductBadgeProps) {
  const styles: Record<string, string> = {
    new: 'bg-blue text-white',
    sale: 'bg-green text-white',
    trending: 'bg-red text-white',
  };

  return (
    <span className={`
      absolute top-0 left-0 px-4 py-2 text-sm font-bold rounded-tl-2xl rounded-br-2xl
      ${styles[type.toLowerCase()]}
    `}>
      {type}
    </span>
  );
}