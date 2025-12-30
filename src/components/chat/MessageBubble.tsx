import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import { ChatMessage, UserResponse, QuizResponse, FormResponse } from './types';
import { formatTimestamp } from './utils';
import { TextMessage, QuizComponent, FormComponent } from './components';
import { useAppSelector } from '../../store/hooks';
import ImageViewer from './components/ImageViewer';


interface MessageBubbleProps {
  message: ChatMessage & { products?: any[] };
  onUserResponse: (response: UserResponse) => Promise<void>;
  botName?: string;
  logoUrl?: string;
  primaryColor?: string;
}


const isImageUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.toLowerCase();
    return /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)$/i.test(pathname);
  } catch {
    return /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?|#|$)/i.test(url.toLowerCase());
  }
};


const ImageDisplay: React.FC<{ url: string }> = ({ url }) => {
  const [showViewer, setShowViewer] = useState(false);

  return (
    <>
      <div 
        className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all my-3 cursor-pointer"
        onClick={() => setShowViewer(true)}
      >
        <div className="w-full bg-gray-100 relative">
          <img 
            src={url} 
            alt="Product" 
            className="w-full h-auto object-cover group-hover:scale-105 transition-transform"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
          </div>
        </div>
      </div>
      {showViewer && (
        <ImageViewer
          src={url}
          onClose={() => setShowViewer(false)}
        />
      )}
    </>
  );
};


const extractUrlsFromObject = (obj: any): { imageUrls: string[]; productUrls: string[] } => {
  const imageUrls: string[] = [];
  const productUrls: string[] = [];
  
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === 'string' && (value.includes('https://') || value.includes('http://'))) {
      if (value.includes('.jpg') || value.includes('.jpeg') || value.includes('.png') || value.includes('.webp') || value.includes('.gif') || value.includes('.svg')) {
        if (!imageUrls.includes(value)) imageUrls.push(value);
      } else {
        if (!productUrls.includes(value)) productUrls.push(value);
      }
    }
  });
  
  return { imageUrls, productUrls };
};


const LinkPreviewCard: React.FC<{ url: string; brandColor: string }> = ({ url, brandColor }) => {
  try {
    return (
      <div className="inline-block my-1">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 hover:scale-[1.02]"
          style={{ backgroundColor: brandColor }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          View Product
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    );
  } catch {
    return (
      <a 
        href={url} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-blue-600 hover:underline inline-flex items-center gap-1"
      >
        View Link
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    );
  }
};


const markdownComponents: Components = {
  h1: ({ children }) => <h1 className="text-2xl font-bold mb-3 mt-4">{children}</h1>,
  h2: ({ children }) => <h2 className="text-xl font-bold mb-2 mt-3">{children}</h2>,
  h3: ({ children }) => <h3 className="text-lg font-semibold mb-2 mt-3">{children}</h3>,
  p: ({ children }) => <p className="mb-2 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
  li: ({ children }) => <li className="ml-2">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  code: ({ children }) => <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>,
  blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-300 pl-4 italic my-2">{children}</blockquote>,
  img: ({ src, alt }) => {
    if (!src) return null;
    return (
      <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all my-3">
        <div className="w-full bg-gray-100">
          <img 
            src={src} 
            alt={alt || 'Product'} 
            className="w-full h-auto object-cover group-hover:scale-105 transition-transform"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
        {alt && (
          <div className="p-3 bg-white">
            <p className="text-sm text-gray-700 font-medium">{alt}</p>
          </div>
        )}
      </div>
    );
  },
};


const TextWithLinks: React.FC<{ text: string; brandColor: string }> = ({ text, brandColor }) => {
  const urlRegex = /(?:【)?(https?:\/\/[^\s<>"{}|\\^`\[\]】]+)(?:】)?/gi;
  
  const renderContent = () => {
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    
    const regex = new RegExp(urlRegex.source, urlRegex.flags);
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      const url = match[1];
      const startIndex = match.index;
      const fullMatch = match[0];
      
      if (startIndex > lastIndex) {
        const beforeText = text.substring(lastIndex, startIndex);
        elements.push(
          <div key={`text-${lastIndex}`}>
            <ReactMarkdown components={markdownComponents}>{beforeText}</ReactMarkdown>
          </div>
        );
      }
      
      if (isImageUrl(url)) {
        elements.push(<ImageDisplay key={`url-${startIndex}`} url={url} />);
      } else {
        elements.push(<LinkPreviewCard key={`url-${startIndex}`} url={url} brandColor={brandColor} />);
      }
      
      lastIndex = startIndex + fullMatch.length;
    }
    
    if (lastIndex < text.length) {
      const remainingText = text.substring(lastIndex);
      elements.push(
        <div key={`text-${lastIndex}`}>
          <ReactMarkdown components={markdownComponents}>{remainingText}</ReactMarkdown>
        </div>
      );
    }
    
    return elements.length > 0 ? elements : (
      <ReactMarkdown components={markdownComponents}>{text}</ReactMarkdown>
    );
  };
  
  return <div className="space-y-2">{renderContent()}</div>;
};


const ExpandableProductCard: React.FC<{ product: any; brandColor: string }> = ({ product, brandColor }) => {
  const [isExpanded, setIsExpanded] = useState(false);


  const { imageUrls, productUrls } = extractUrlsFromObject(product);
  const imageUrl = imageUrls[0] || null;
  const productUrl = productUrls[0] || null;


  const getTitle = (): string => {
    for (const [key, value] of Object.entries(product)) {
      if (typeof value === 'string' && /name|title|product/i.test(key)) {
        return String(value);
      }
    }
    return 'Product';
  };


  const getDescription = (): string => {
    if (product.reasoning?.Why || product.reasoning?.why) {
      return product.reasoning.Why || product.reasoning.why;
    }
    for (const [key, value] of Object.entries(product)) {
      if (typeof value === 'string' && /description|details|desc/i.test(key)) {
        return String(value);
      }
    }
    return '';
  };


  const getPrice = (): string | null => {
    if (product.price) return String(product.price);
    for (const [key, value] of Object.entries(product)) {
      if (/price|cost|amount|mrp|value/i.test(key) && (typeof value === 'string' || typeof value === 'number')) {
        return String(value);
      }
    }
    return null;
  };


  const getRating = (): number | null => {
    if (product.rating && typeof product.rating === 'number') return product.rating;
    for (const [key, value] of Object.entries(product)) {
      if (/rating|score|stars/i.test(key)) {
        const num = typeof value === 'string' ? parseFloat(value) : Number(value);
        if (!isNaN(num) && num >= 0 && num <= 5) return num;
      }
    }
    return null;
  };


  const title = getTitle();
  const description = getDescription();
  const price = getPrice();
  const rating = getRating();


  const features: string[] = [];
  if (Array.isArray(product.features)) features.push(...product.features);
  if (product.reasoning?.What || product.reasoning?.what) {
    features.push(`💡 ${product.reasoning.What || product.reasoning.what}`);
  }


  return (
    <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
      <div className="w-full overflow-hidden bg-gray-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            onError={(e) => {(e.target as HTMLImageElement).style.display='none';}}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        {(price || rating) && (
          <div className="flex items-center justify-between mb-3">
            {price && (
              <div className="text-lg font-bold text-gray-900">
                {price.includes('₹') || price.includes('$') ? price : `₹${price}`}
              </div>
            )}
            {rating && rating > 0 && rating <= 5 && (
              <div className="flex items-center gap-1">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-gray-600 font-medium">{rating.toFixed(1)}</span>
              </div>
            )}
          </div>
        )}


        {title && (
          <h3 className="font-semibold text-gray-900 mb-2 text-base" title={title}>
            {title}
          </h3>
        )}


        {description && (
          <div className="mb-3">
            <p className={`text-sm text-gray-600 leading-relaxed ${isExpanded ? '' : 'line-clamp-3'}`} title={description}>
              {description}
            </p>
          </div>
        )}


        {features.length > 0 && (
          <div className="mb-3 space-y-2">
            {(isExpanded ? features : features.slice(0, 3)).map((feature: string, i: number) => {
              let featureStyle = "text-xs px-3 py-2 rounded-lg block leading-relaxed";
              if (feature.startsWith('✓')) featureStyle += " bg-green-50 text-green-700 border border-green-200";
              else if (feature.startsWith('💡')) featureStyle += " bg-blue-50 text-blue-700 border border-blue-200";
              else if (feature.startsWith('⚠️')) featureStyle += " bg-yellow-50 text-yellow-700 border border-yellow-200";
              else if (feature.includes('Match:')) featureStyle += " bg-purple-50 text-purple-700 border border-purple-200 font-semibold";
              else featureStyle += " bg-gray-50 text-gray-700 border border-gray-200";
              return (
                <div key={i} className={featureStyle}>
                  {feature}
                </div>
              );
            })}
          </div>
        )}


        <div className="mt-auto pt-2">
          <div className="flex items-center justify-between mb-2">
            <div className="text-lg font-bold text-gray-900">
              {product.price ? (
                product.price.toString().includes('₹') ? product.price : `₹${product.price}`
              ) : ''}
            </div>
            {product.rating && (
              <div className="rating-container">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i} 
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-gray-600 font-medium">{product.rating}</span>
              </div>
            )}
          </div>

          {product.originalPrice && (
            <div className="text-sm text-gray-500 line-through mb-2">
              {product.originalPrice.toString().includes('₹') ? 
                product.originalPrice : 
                `₹${product.originalPrice}`}
            </div>
          )}
              
          <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block w-full bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors text-center"
            style={{ backgroundColor: brandColor }}
          >
            View Product
          </a>
        </div>
      </div>
    </div>
  );
};


const ProductCarousel: React.FC<{ products: any[]; brandColor: string }> = ({ products, brandColor }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showImageViewer, setShowImageViewer] = useState(false);

  const nextProduct = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
  };

  const prevProduct = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  if (products.length === 0) return null;

  return (
    <div className="relative">
      <div className="bg-white rounded-lg border border-gray-200">
        <div key={currentIndex} className="bg-white p-4 rounded-lg flex flex-col">
          <div 
            className="product-img-wrapper bg-gray-100 rounded-lg overflow-hidden mb-3 cursor-pointer relative group"
            onClick={() => setShowImageViewer(true)}
          >
            <img 
              src={products[currentIndex].image} 
              alt={products[currentIndex].title}
              className="w-full h-[300px] object-contain group-hover:scale-105 transition-transform"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300';
              }}
            />
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </div>
          </div>

          <h3 className="font-medium text-gray-900 text-sm line-clamp-2 min-h-[2.5rem]">
            {products[currentIndex].title}
          </h3>

          <div className="mt-auto pt-2">
            <div className="flex items-center justify-between mb-2">
              <div className="text-lg font-bold text-gray-900">
                {products[currentIndex].price ? (
                  products[currentIndex].price.toString().includes('₹') ? products[currentIndex].price : `₹${products[currentIndex].price}`
                ) : ''}
              </div>
              {products[currentIndex].rating && (
                <div className="rating-container">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <svg 
                        key={i} 
                        className={`w-4 h-4 ${i < Math.floor(products[currentIndex].rating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600 font-medium">{products[currentIndex].rating}</span>
                </div>
              )}
            </div>

            <a
              href={products[currentIndex].url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block w-full text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors text-center"
              style={{ backgroundColor: brandColor }}
            >
              View Product
            </a>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      {products.length > 1 && (
        <>
          <button
            onClick={prevProduct}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors z-10"
            aria-label="Previous product"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-6-6 6-6" />
            </svg>
          </button>

          <button
            onClick={nextProduct}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors z-10"
            aria-label="Next product"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Progress Indicators */}
          <div className="flex justify-center gap-2 mt-4">
            {products.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentIndex ? 'w-6' : 'bg-gray-300'
                }`}
                style={idx === currentIndex ? { backgroundColor: brandColor } : {}}
                aria-label={`Go to product ${idx + 1}`}
              />
            ))}
          </div>

          {/* Product Counter */}
          <div className="text-center mt-2 text-sm text-gray-600">
            Product {currentIndex + 1} of {products.length}
          </div>
        </>
      )}

      {showImageViewer && (
        <ImageViewer
          src={products[currentIndex].image}
          alt={products[currentIndex].title}
          onClose={() => setShowImageViewer(false)}
        />
      )}
    </div>
  );
};


const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onUserResponse,
  botName,
  logoUrl,
  primaryColor
}) => {
  const isUser = message.type === 'user';
  const isLoading = message.isLoading;


  const onboardingAiLogo = useAppSelector((state) => state.onboarding.ai_personality?.logo_url);
  const brandLogo = useMemo(() => {
    try {
      if (logoUrl) return logoUrl;
      if (onboardingAiLogo) return onboardingAiLogo;
      const keys = ['shoptimism_brand_info', 'brandInfo'];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const obj = JSON.parse(raw);
        const url = obj.chat_icon_url || obj.logo_url || obj.ai_personality?.logo_url;
        if (typeof url === 'string' && url.length > 0) return url;
      }
    } catch {}
    return undefined;
  }, [logoUrl, onboardingAiLogo]);


  const displayBotName = botName || 'Assistant';
  const brandColor = primaryColor || '#008081';


  const renderInner = () => {
    if (isLoading) {
      return (
        <div className="flex items-center space-x-2 py-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span className="text-sm text-gray-500">Thinking...</span>
        </div>
      );
    }


    switch (message.content.type) {
      case 'text':
        const textData = message.content.data as any;
        const hasUrls = textData.text && /(?:【)?(https?:\/\/[^\s<>"{}|\\^`\[\]】]+)(?:】)?/gi.test(textData.text);
        
        if (hasUrls && !isUser) {
          return <TextWithLinks text={textData.text} brandColor={brandColor} />;
        }
        return <TextMessage content={textData} />;
        
      case 'quiz':
        return (
          <QuizComponent
            content={message.content.data as any}
            onResponse={(response: QuizResponse) => onUserResponse({
              messageId: message.id,
              type: 'quiz',
              data: response,
            })}
          />
        );
      case 'form':
        return (
          <FormComponent
            content={message.content.data as any}
            onResponse={(response: FormResponse) => onUserResponse({
              messageId: message.id,
              type: 'form',
              data: response,
            })}
          />
        );
      case 'mixed':
        const mixedData = message.content.data as any;
        return (
          <div className="space-y-4">
            {mixedData.components.map((component: any, index: number) => {
              if (component.text !== undefined) {
                const hasUrls = /(?:【)?(https?:\/\/[^\s<>"{}|\\^`\[\]】]+)(?:】)?/gi.test(component.text);
                if (hasUrls) {
                  return <TextWithLinks key={index} text={component.text} brandColor={brandColor} />;
                }
                return <TextMessage key={index} content={component} />;
              }
              if (component.question !== undefined) {
                return (
                  <QuizComponent
                    key={index}
                    content={component}
                    onResponse={(response: QuizResponse) => onUserResponse({
                      messageId: message.id,
                      type: 'quiz',
                      data: response,
                    })}
                  />
                );
              }
              if (component.products !== undefined) {
                return (
                  <ProductCarousel key={index} products={component.products} brandColor={brandColor} />
                );
              }
              if (component.fields !== undefined) {
                return (
                  <FormComponent
                    key={index}
                    content={component}
                    onResponse={(response: FormResponse) => onUserResponse({
                      messageId: message.id,
                      type: 'form',
                      data: response,
                    })}
                  />
                );
              }
              return null;
            })}
          </div>
        );
      default:
        return <div className="text-gray-500 italic">Unsupported content type</div>;
    }
  };


  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}>
      <div className={`flex items-start space-x-3 max-w-2xl ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
        <div className={`flex-shrink-0 rounded-full overflow-hidden border ${isUser ? 'bg-blue-500' : 'border-gray-200 bg-white'} w-[30px] h-[30px] md:w-[50px] md:h-[50px]`}>
          {isUser ? (
            <div className="w-full h-full flex items-center justify-center text-white">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
          ) : (
            brandLogo ? (
              <img
                src={brandLogo}
                alt={displayBotName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'w-full h-full flex items-center justify-center text-white font-semibold text-sm';
                    fallback.style.backgroundColor = brandColor;
                    fallback.textContent = (displayBotName?.charAt(0) || 'A').toUpperCase();
                    parent.replaceChildren(fallback);
                  }
                }}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-white font-semibold text-sm"
                style={{ backgroundColor: brandColor }}
              >
                {(displayBotName?.charAt(0) || 'A').toUpperCase()}
              </div>
            )
          )}
        </div>


        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} w-full`}>
          {isUser ? (
            <div className="bg-blue-500 text-white rounded-xl px-4 py-3 shadow-sm">
              {renderInner()}
            </div>
          ) : (
            <div className="bg-white rounded-xl px-5 py-4 shadow-md border border-gray-100 w-full">
              <div
                className="flex items-center justify-between text-[11px] uppercase tracking-wide font-semibold pb-2 border-b border-gray-100"
                style={{ color: brandColor }}
              >
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" style={{ color: brandColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {displayBotName}
                </span>
                <span className="flex items-center gap-1 normal-case text-xs text-gray-500">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Online
                </span>
              </div>
              <div className="text-gray-800 space-y-4 mt-3">
                {renderInner()}
                {(!isUser && (message as any).products && (message as any).products.length > 0) && (
                  <div className="pt-3 border-t border-gray-100">
                    <ProductCarousel products={(message as any).products} brandColor={brandColor} />
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {formatTimestamp(message.timestamp)}
              </div>
            </div>
          )}
          {!isUser && <div className="h-1" />}
          {isUser && (
            <div className={`text-xs text-gray-500 mt-1 px-1 ${isUser ? 'text-right' : 'text-left'}`}>
              {formatTimestamp(message.timestamp)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default MessageBubble;
