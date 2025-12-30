import React from 'react';

interface SupportBannerProps {
  onClick: () => void;
  primaryColor?: string;
}

const SupportBanner: React.FC<SupportBannerProps> = ({ onClick, primaryColor }) => {
  const bgColor = primaryColor || '#008081';
  
  return (
    <div 
      className="px-4 py-2 bg-opacity-90"
      style={{ backgroundColor: bgColor }}
    >
      <button
        onClick={onClick}
        className="w-full text-center px-4 py-2 rounded-md text-white bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 text-sm transition-colors"
      >
        <span className="text-base">💭</span>
        <span>Need Human Expert?</span>
      </button>
    </div>
  );
};

export default SupportBanner;
