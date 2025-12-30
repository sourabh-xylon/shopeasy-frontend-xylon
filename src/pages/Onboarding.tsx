import React from 'react'
import OnboardingHeader from '../components/onboarding/OnboardingHeader'
import BusinessDetailsForm from '../components/onboarding/BusinessDetailsForm'

export default function Onboarding(){
  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <OnboardingHeader />
        <div className="mt-4">
          <BusinessDetailsForm />
        </div>
      </div>
    </div>
  )
}
