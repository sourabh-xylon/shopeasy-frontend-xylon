import React from 'react';
import OnboardingLayout from '../components/OnboardingLayout';
import TrafficSelector from '../components/onboarding/TrafficSelector';

const OnboardingStep2: React.FC = () => {
  return (
    <OnboardingLayout>
      <TrafficSelector />
    </OnboardingLayout>
  );
};

export default OnboardingStep2;
