import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

interface OnboardingLayoutProps {
  children: React.ReactNode;
}

const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({ children }) => {
  const { currentStep } = useAppSelector((state) => state.onboarding);
  const navigate = useNavigate();
  
  const totalSteps = 9; // Updated to match the image
  const progressPercentage = Math.round((currentStep / totalSteps) * 100);

  // Define all onboarding steps exactly as shown in the image
  const steps = [
    { number: 1, title: 'Business Profile' },
    { number: 2, title: 'Traffic Analytics' },
    { number: 3, title: 'Business Goals' },
  { number: 4, title: 'Integration' },
  { number: 5, title: 'Platform Integration' },
    { number: 6, title: 'Product Catalog' },
    { number: 7, title: 'Knowledge Base' },
  { number: 8, title: 'Product Expert' }
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[340px] bg-shoptimism-main-bg border-r-2 border-gray-400 p-6 flex flex-col fixed h-screen left-0 top-0 z-10 overflow-y-auto">
        {/* Logo Section */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-900 mb-0 leading-tight">Shoptimism</h2>
              <p className="text-xs text-gray-600 m-0 leading-tight">Your 24/7 AI Product Expert</p>
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-900">Setup Progress</span>
            <span className="text-sm font-semibold text-gray-900">{progressPercentage}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded mb-2">
            <div 
              className="h-full bg-black rounded transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <div className="text-left">
            <span className="text-xs text-gray-600">Step {currentStep} of {totalSteps}</span>
          </div>
        </div>

        {/* Navigation Steps */}
        <div className="flex-1 overflow-y-auto">
          <nav className="flex flex-col gap-1">
            {steps.map((step) => {
              const isCompleted = currentStep > step.number;
              const isCurrent = currentStep === step.number;
              const isUpcoming = currentStep < step.number;
              
              return (
                <div
                  key={step.number}
                  className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all cursor-pointer mb-2 ${
                    isCurrent 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white text-gray-900 border-black hover:border-gray-600'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                    isCompleted 
                      ? 'bg-shoptimism-olive text-white'
                      : isCurrent 
                        ? 'bg-white text-black'
                        : 'bg-gray-200 text-gray-900'
                  }`}>
                    {isCompleted ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      step.number
                    )}
                  </div>
                  <div className="flex-1">
                    <span className={`text-sm font-medium leading-tight ${
                      isCurrent ? 'text-white font-semibold' : 'text-gray-900'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Top Navbar */}
      <nav className="fixed top-0 left-[340px] right-0 bg-white border-b border-gray-200 px-6 py-4 h-16 z-10">
        <div className="flex items-center justify-between h-full max-w-5xl mx-auto px-4">
          <div className="flex items-center">
            <h1 className="text-lg font-bold text-shoptimism-olive">Shoptimism</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13M12 17H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Help
            </button>
            
            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-shoptimism-olive hover:bg-green-700 rounded-lg transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Email Support
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-[340px] bg-white min-h-screen pt-16">
        <div className="p-8 max-w-4xl mx-auto">
          {children}
        </div>
      </main>

      {/* Chat Support Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <button
          onClick={() => currentStep >= 8 ? navigate('/app/go-live') : undefined}
          className="w-15 h-15 rounded-full bg-gradient-to-br from-shoptimism-olive to-green-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center"
          title={currentStep >= 8 ? 'Preview Assistant' : 'Chat' }
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default OnboardingLayout;
