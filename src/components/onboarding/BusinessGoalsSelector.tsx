import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateBusinessGoals, setBusinessGoalsData, nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';

interface BusinessGoal {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode; 
  metric: string;
}

// ADDED: SVG icon components
const goalIcons = {
  'improve-conversion': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  'lead-generation': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  'customer-retargeting': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  'higher-aov': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  'reduce-cart-abandonment': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  'product-discovery': (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  )
};

const businessGoals: BusinessGoal[] = [
  {
    id: 'improve-conversion',
    title: 'Improve Conversion',
    description: 'Turn more visitors into customers',
    icon: goalIcons['improve-conversion'], // CHANGED
    metric: '3x boost average'
  },
  {
    id: 'lead-generation',
    title: 'Lead Generation',
    description: 'Capture more qualified prospects',
    icon: goalIcons['lead-generation'], // CHANGED
    metric: '40% increase'
  },
  {
    id: 'customer-retargeting',
    title: 'Customer Re-targeting',
    description: 'Bring back previous visitors',
    icon: goalIcons['customer-retargeting'], // CHANGED
    metric: '25% return rate'
  },
  {
    id: 'higher-aov',
    title: 'Higher AOV',
    description: 'Increase average order value',
    icon: goalIcons['higher-aov'], // CHANGED
    metric: '35% uplift'
  },
  {
    id: 'reduce-cart-abandonment',
    title: 'Reduce Cart Abandonment',
    description: 'Recover lost sales',
    icon: goalIcons['reduce-cart-abandonment'], // CHANGED
    metric: '60% recovery'
  },
  {
    id: 'product-discovery',
    title: 'Product Discovery',
    description: 'Help customers find the right products',
    icon: goalIcons['product-discovery'], // CHANGED
    metric: '50% better matching'
  }
];

const BusinessGoalsSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { businessGoals: selectedGoals } = useAppSelector((state) => state.onboarding);

  const handleGoalToggle = (goalId: string) => {
    const updatedGoals = selectedGoals.includes(goalId)
      ? selectedGoals.filter(id => id !== goalId)
      : [...selectedGoals, goalId];
    
    dispatch(updateBusinessGoals(updatedGoals));
    dispatch(setBusinessGoalsData({
      primary_goals: updatedGoals
    }));
  };

  const handleContinue = () => {
    if (selectedGoals.length > 0) {
      dispatch(nextStep());
      navigate('/onboarding/step-4');
    }
  };

  const handleBack = () => {
    navigate('/onboarding/step-2');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Section - CHANGED: Replaced emoji with SVG */}
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">What would you like Shoptimism to help you achieve?</h2>
        <p className="text-lg text-gray-600">Select all goals that matter to your business (you can choose multiple)</p>
      </div>

      {/* Business Goals Section - CHANGED: Replaced emoji with SVG */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Business Goals</h3>
        
        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {businessGoals.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            
            return (
              <div
                key={goal.id}
                onClick={() => handleGoalToggle(goal.id)}
                className={`p-6 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                  isSelected
                    ? 'border-shoptimism-olive bg-green-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`${isSelected ? 'text-green-600' : 'text-gray-600'}`}>
                    {goal.icon}
                  </div>
                  <div className={`text-sm px-3 py-1 rounded-full font-medium ${
                    isSelected ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {goal.metric}
                  </div>
                </div>
                
                <div>
                  <h4 className={`text-lg font-semibold mb-2 ${
                    isSelected ? 'text-shoptimism-olive' : 'text-gray-900'
                  }`}>
                    {goal.title}
                  </h4>
                  <p className={`text-sm ${
                    isSelected ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {goal.description}
                  </p>
                </div>

                {/* Selection indicator */}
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

      {/* Form Actions */}
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={selectedGoals.length === 0}
          className={`px-8 py-3 rounded-lg font-medium transition-colors ${
            selectedGoals.length > 0
              ? 'bg-shoptimism-olive text-white hover:bg-green-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default BusinessGoalsSelector;
