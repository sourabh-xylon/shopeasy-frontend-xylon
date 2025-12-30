import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateTrafficLevel, setTrafficAnalytics, nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';

interface TrafficOption {
  id: string;
  label: string;
  description: string;
}

const trafficOptions: TrafficOption[] = [
  {
    id: 'less-than-1000',
    label: 'Less than 1,000',
    description: 'Just getting started'
  },
  {
    id: '1001-2500',
    label: '1,001 - 2,500',
    description: 'Growing steadily'
  },
  {
    id: '2501-5000',
    label: '2,501 - 5,000',
    description: 'Solid traffic base'
  },
  {
    id: '5001-10000',
    label: '5,001 - 10,000',
    description: 'Strong online presence'
  },
  {
    id: '10000-plus',
    label: '10,000+',
    description: 'High-traffic store'
  }
];

const TrafficSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { trafficLevel } = useAppSelector((state) => state.onboarding);

  const handleTrafficSelect = (trafficLevel: string) => {
    dispatch(updateTrafficLevel(trafficLevel));
    // Also store in the traffic analytics format
    dispatch(setTrafficAnalytics({
      monthly_visitors: trafficLevel
    }));
  };

  const handleContinue = () => {
    if (trafficLevel) {
      dispatch(nextStep());
      navigate('/onboarding/step-3');
    }
  };

  const handleBack = () => {
    navigate('/onboarding/step-1');
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header Section */}
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3V21H21V3H3Z" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 16L12 8L16 12L20 6" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Help us understand your store's reach</h2>
        <p className="text-lg text-gray-600">This helps us customize Zoe's recommendations for your traffic level</p>
      </div>

      {/* Monthly Visitors Section */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Monthly Visitors</h2>
        
        {/* Traffic Level Options */}
        <div className="space-y-4 max-w-2xl mx-auto">
          {trafficOptions.map((option) => (
            <label
              key={option.id}
              className={`block w-full p-6 rounded-lg border-2 cursor-pointer transition-all hover:border-gray-300 ${
                trafficLevel === option.id
                  ? 'border-shoptimism-olive bg-green-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center">
                <input
                  type="radio"
                  name="traffic"
                  value={option.id}
                  checked={trafficLevel === option.id}
                  onChange={() => handleTrafficSelect(option.id)}
                  className="w-5 h-5 text-shoptimism-olive border-gray-300 focus:ring-shoptimism-olive"
                />
                <div className="ml-4 flex-1">
                  <h4 className={`text-lg font-semibold mb-1 ${
                    trafficLevel === option.id ? 'text-shoptimism-olive' : 'text-gray-900'
                  }`}>
                    {option.label}
                  </h4>
                  <p className={`text-sm ${
                    trafficLevel === option.id ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {option.description}
                  </p>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between max-w-2xl mx-auto">
        <button
          onClick={handleBack}
          className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={!trafficLevel}
          className={`px-8 py-3 rounded-lg font-medium transition-colors ${
            trafficLevel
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

export default TrafficSelector;
