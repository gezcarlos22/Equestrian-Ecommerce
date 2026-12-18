interface ProductDescriptionProps {
  shortDescription?: string;
  longDescription?: string;
}

const ProductDescription = ({
  shortDescription = "Equinavia Crown Mips Riding Helmet",
  longDescription = "Featuring Mips® technology, this helmet includes a low-friction layer inside to reduce rotational force during impacts. The sleek design boasts a shiny frame and excellent ventilation. Its durable shell can withstand high impacts, while the comfortable lining ensures a snug fit.",
}: ProductDescriptionProps) => {
  return (
    <div className="w-full max-w-2xl font-sans flex flex-col gap-3 mb-4">
      <h2 className="text-lg font-bold tracking-wider text-neutral-800 uppercase">
        About the product
      </h2>

      <h3 className="text-lg font-normal text-neutral-600">
        {shortDescription}
      </h3>

      <p className="text-base font-normal text-neutral-500 leading-relaxed max-w-prose">
        {longDescription}
      </p>
    </div>
  );
};

export default ProductDescription;
