import React from 'react';

export interface ProductProps {
  id: string;
  name: string;
  description: string;
  size: string;
  quantity: number;
  price: number;
  image?: string;
  className?: string;
}

const Product: React.FC<ProductProps> = ({
  name,
  description,
  size,
  quantity,
  price,
  image,
  className = ''
}) => {
  return (
    <div className={`border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors ${className}`}>
      <div className="flex gap-4">
        {/* Product Image */}
        {image ? (
          <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
            <img src={image} alt={name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
            <span className="text-xs text-gray-400">No image</span>
          </div>
        )}
        
        {/* Product Info */}
        <div className="flex-1">
          {/* Header with Name and Price */}
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="text-base font-bold font-rubik">{name}</h4>
              <p className="text-sm font-open-sans text-gray-600">{description}</p>
            </div>
            <span className="text-base font-bold font-rubik">${price.toFixed(2)}</span>
          </div>

          {/* Size and Quantity */}
          <div className="flex items-center justify-between">
            <div className="flex gap-4 text-sm font-open-sans text-gray-500">
              <span>Size {size}</span>
              <span>Quantity {quantity}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;