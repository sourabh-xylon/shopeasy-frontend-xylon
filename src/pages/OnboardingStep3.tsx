import React from 'react';
import OnboardingLayout from '../components/OnboardingLayout';
import BusinessGoalsSelector from '../components/onboarding/BusinessGoalsSelector';

const OnboardingStep3: React.FC = () => {
  return (
    <OnboardingLayout>
      <BusinessGoalsSelector />
    </OnboardingLayout>
  );
};

export default OnboardingStep3;
