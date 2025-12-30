import React from 'react';
import BrandingSettings from './ProductBranding'; // Import your new component

const BrandPage: React.FC = () => {
  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Brand Settings</h1>
          <p className="text-gray-600 mt-1">Update brand info, assistant name, greeting and color</p>
        </div>
      </div>

      {/* Content - Use your ProductBranding component */}
      <BrandingSettings />
    </div>
  );
};

export default BrandPage;
