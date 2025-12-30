import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateSelectedPlatform, setPlatformConnection, nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';

interface Platform {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode; // CHANGED: string to ReactNode
  isPopular?: boolean;
}

// ADDED: SVG icon components
const platformIcons = {
  shopify: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  woocommerce: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  ),
  magento: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  bigcommerce: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  custom: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
};

const platforms: Platform[] = [
  {
    id: 'shopify',
    name: 'Shopify',
    description: 'Connect your web store',
    icon: platformIcons.shopify, // CHANGED
    isPopular: true
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    description: 'Coming soon',
    icon: platformIcons.woocommerce, // CHANGED
    isPopular: false
  },
  {
    id: 'magento',
    name: 'Magento',
    description: 'Coming soon',
    icon: platformIcons.magento, // CHANGED
    isPopular: false
  },
  {
    id: 'bigcommerce',
    name: 'BigCommerce',
    description: 'Coming soon',
    icon: platformIcons.bigcommerce, // CHANGED
    isPopular: false
  },
  {
    id: 'custom',
    name: 'Custom/Other',
    description: 'Coming soon',
    icon: platformIcons.custom, // CHANGED
    isPopular: false
  }
];

const PlatformSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { selectedPlatform } = useAppSelector((state) => state.onboarding);

  React.useEffect(() => {
    if (!selectedPlatform) {
      handlePlatformSelect('shopify');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlatformSelect = (platformId: string) => {
    dispatch(updateSelectedPlatform(platformId));
    const selectedPlatformData = platforms.find(p => p.id === platformId);
    dispatch(setPlatformConnection({
      platform_name: selectedPlatformData?.name || platformId
    }));
  };

  const handleContinue = () => {
    if (selectedPlatform) {
      dispatch(nextStep());
      navigate('/onboarding/step-5');
    }
  };

  const handleBack = () => {
    navigate('/onboarding/step-3');
  };

  const handleSkip = () => {
    dispatch(nextStep());
    navigate('/onboarding/step-5');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Section */}
      <div className="text-center">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Integration</h2>
        <p className="text-lg text-gray-600">Connect your platform for real-time inventory sync and order management</p>
      </div>

      {/* Platform Selection */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Platform Integration</h3>
        
        {/* Platforms Grid - CHANGED: Replaced emoji with SVG */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {platforms.map((platform) => {
            const isSelected = selectedPlatform === platform.id;
            const isDisabled = platform.id !== 'shopify';
            return (
              <div
                key={platform.id}
                onClick={() => !isDisabled && handlePlatformSelect(platform.id)}
                className={`p-6 rounded-lg border-2 relative transition-all ${
                  isSelected
                    ? 'border-shoptimism-olive bg-green-50 shadow-md'
                    : 'border-gray-200 bg-white'
                } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md hover:border-gray-300'}`}
              >
                {platform.id === 'shopify' && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-green-500 text-white text-xs font-medium px-2 py-1 rounded-full">Default</span>
                  </div>
                )}
                <div className="flex items-start gap-4">
                  <div className={`${isSelected ? 'text-green-600' : 'text-gray-600'}`}>
                    {platform.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-lg font-semibold mb-2 ${
                      isSelected ? 'text-shoptimism-olive' : 'text-gray-900'
                    }`}>
                      {platform.name}
                    </h4>
                    <p className={`text-sm ${
                      isSelected ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {platform.description}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <div className="flex justify-end mt-4">
                    <div className="w-6 h-6 bg-shoptimism-olive rounded-full flex items-center justify-center">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* What happens next section */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h4 className="text-lg font-semibold text-gray-900 mb-3">What happens next?</h4>
        <p className="text-gray-600">We'll securely connect to your web store to sync inventory levels, order status, and enable real-time updates for your customers.</p>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        
        <div>
          <button
            onClick={handleContinue}
            disabled={!selectedPlatform}
            className={`px-8 py-3 rounded-lg font-medium transition-colors ${
              selectedPlatform
                ? 'bg-shoptimism-olive text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlatformSelector;
