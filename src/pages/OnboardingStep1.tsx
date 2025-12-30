import React, { useEffect } from 'react'
import { useAppDispatch } from '../store/hooks'
import { setCurrentStep } from '../store/onboardingSlice'
import OnboardingLayout from '../components/OnboardingLayout'
import BusinessTypeSelector from '../components/onboarding/BusinessTypeSelector'

export default function OnboardingStep1() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(setCurrentStep(1))
  }, [dispatch])

  return (
    <OnboardingLayout>
      <BusinessTypeSelector />
    </OnboardingLayout>
  )
}
