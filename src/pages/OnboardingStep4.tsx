import React from 'react';
import OnboardingLayout from '../components/OnboardingLayout';
import PlatformSelector from '../components/onboarding/PlatformSelector';

const OnboardingStep4: React.FC = () => {
  return (
    <OnboardingLayout>
      <PlatformSelector />
    </OnboardingLayout>
  );
};

export default OnboardingStep4;
