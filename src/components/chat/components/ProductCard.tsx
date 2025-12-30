import React, { useState } from 'react';
import { ProductContent, Product } from '../types';
import { formatPrice } from '../utils';

interface ProductCardProps {
  content: ProductContent;
}

// Helper function to check if URL is an image
const isImageUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();
    return /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)$/i.test(pathname);
  } catch {
    return /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?|#|$)/i.test(url.toLowerCase());
  }
};

// Helper function to extract URLs from product object
const extractUrlsFromProduct = (product: any): { imageUrl: string | null; productUrl: string | null } => {
  const imageUrls: string[] = [];
  const productUrls: string[] = [];
  
  const extractFromValue = (value: any) => {
    if (typeof value === 'string' && (value.startsWith('http://') || value.startsWith('https://'))) {
      if (isImageUrl(value)) {
        if (!imageUrls.includes(value)) imageUrls.push(value);
      } else {
        if (!productUrls.includes(value)) productUrls.push(value);
      }
    } else if (Array.isArray(value)) {
      value.forEach(item => extractFromValue(item));
    } else if (typeof value === 'object' && value !== null) {
      Object.values(value).forEach(val => extractFromValue(val));
    }
  };
  
  // Prioritize common field names first
  const urlFields = ['url', 'product_url', 'productUrl', 'Product_URL', 'link', 'href'];
  for (const field of urlFields) {
    if (product[field] && typeof product[field] === 'string' && !isImageUrl(product[field])) {
      if (!productUrls.includes(product[field])) productUrls.push(product[field]);
    }
  }
  
  const imageFields = ['image', 'image_url', 'imageUrl', 'Image_URL', 'img', 'picture'];
  for (const field of imageFields) {
    if (product[field] && typeof product[field] === 'string' && isImageUrl(product[field])) {
      if (!imageUrls.includes(product[field])) imageUrls.push(product[field]);
    }
  }
  
  // Scan all remaining fields
  Object.values(product).forEach(value => extractFromValue(value));
  
  return {
    imageUrl: imageUrls[0] || null,
    productUrl: productUrls[0] || null
  };
};

const ProductCard: React.FC<ProductCardProps> = ({ content }) => {
  if (!content.products || content.products.length === 0) {
    return <div className="text-gray-500 italic">No products to display</div>;
  }

  const isGrid = content.layout === 'grid';
  const cols = Math.min(Math.max(content.columns || 3, 2), 4);
  const gridColsClass = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';
  const gridClass = isGrid ? `grid gap-4 ${gridColsClass}` : 'space-y-4';

  return (
    <div className={gridClass}>
      {content.products.map((product) => (
        <SingleProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

interface SingleProductCardProps {
  product: Product;
}

const SingleProductCard: React.FC<SingleProductCardProps> = ({ product }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Auto-detect URLs from product object
  const { imageUrl, productUrl } = extractUrlsFromProduct(product);
  const displayImage = imageUrl || product.image;
  const displayUrl = productUrl || product.url;
  
  const availabilityColors = {
    'in-stock': 'text-green-600 bg-green-50',
    'out-of-stock': 'text-red-600 bg-red-50',
    'limited': 'text-yellow-600 bg-yellow-50'
  };

  const availabilityText = {
    'in-stock': 'In Stock',
    'out-of-stock': 'Out of Stock',
    'limited': 'Limited Stock'
  };

  const handleViewProduct = () => {
    if (displayUrl) {
      window.open(displayUrl, '_blank');
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow w-full min-w-[400px]">
      <div className="w-full bg-gray-200">
        <img
          src={displayImage}
          alt={product.title}
          className="w-full h-56 object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://zoeaesthetic.com/images/zoe-logo.png';
          }}
        />
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2" title={product.title}>
          {product.title}
        </h3>

        <p className="text-sm text-gray-600 mb-3 line-clamp-3" title={product.description}>
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <div className="text-xl font-bold text-gray-900">
            {formatPrice(product.price, product.currency)}
          </div>
          
          {product.rating && (
            <div className="flex items-center">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating!)
                        ? 'text-yellow-400'
                        : 'text-gray-300'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="ml-1 text-sm text-gray-500">
                ({product.reviews})
              </span>
            </div>
          )}
        </div>

        {product.features && product.features.length > 0 && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-2">
              {product.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="inline-flex items-center rounded-full border border-blue-300 bg-white text-blue-700 text-xs px-3 py-1 hover:bg-blue-50 transition-colors whitespace-pre-wrap break-words"
                  title={feature}
                >
                  {feature}
                </span>
              ))}
              {product.features.length > 3 && (
                <span className="inline-flex items-center rounded-full border border-blue-200 bg-white text-gray-600 text-xs px-3 py-1">
                  +{product.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-evenly gap-3 mb-2">
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              availabilityColors[product.availability]
            }`}
          >
            {availabilityText[product.availability]}
          </span>

          <button
            onClick={handleViewProduct}
            disabled={!displayUrl}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              displayUrl
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {displayUrl ? 'View Product' : 'Details'}
          </button>
        </div>

        <details open={expanded} onClick={(e) => e.preventDefault()}>
          <summary
            className="text-xs text-blue-700 cursor-pointer select-none inline-flex items-center gap-1"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Hide details' : 'Expand'}
          </summary>
          {expanded && (
            <div className="mt-2 space-y-2 text-sm text-gray-700">
              {product.description && (
                <div>
                  <div className="font-medium">Why</div>
                  <div className="whitespace-pre-wrap">{product.description}</div>
                </div>
              )}
              {product.features?.find(f => f.startsWith('Benefits')) && (
                <div>
                  <div className="font-medium">Benefits</div>
                  <div className="whitespace-pre-wrap">{product.features.find(f => f.startsWith('Benefits'))}</div>
                </div>
              )}
              {product.features?.find(f => f.startsWith('Key')) && (
                <div>
                  <div className="font-medium">Key ingredients</div>
                  <div className="whitespace-pre-wrap">{product.features.find(f => f.startsWith('Key'))}</div>
                </div>
              )}
            </div>
          )}
        </details>
      </div>
    </div>
  );
};

export default ProductCard;
