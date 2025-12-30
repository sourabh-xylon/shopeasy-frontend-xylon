import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { updateBusinessType, nextStep } from '../../store/onboardingSlice'

// ADDED: SVG icon components
const businessTypeIcons: Record<string, React.ReactNode> = {
  'skincare': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  ),
  'clinical-aesthetic': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  'fashion-apparel': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
  ),
  'clothing': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  ),
  'pet-products': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  'sporting-goods': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  'footwear': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  'salon': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  'home-living': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  'food-beverage': (
    <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  )
}

const businessTypes = [
  {
    id: 'skincare',
    name: 'Skincare',
    description: 'Beauty and skincare products',
  },
  {
    id: 'clinical-aesthetic',
    name: 'Clinical-Aesthetic',
    description: 'Aesthetic clinical services and treatments',
  },
  {
    id: 'fashion-apparel',
    name: 'Fashion & Apparel',
    description: 'Clothing and fashion items',
  },
  {
    id: 'clothing',
    name: 'Clothing',
    description: 'Clothing and garments',
  },
  {
    id: 'pet-products',
    name: 'Pet Products',
    description: 'Pet care and accessories',
  },
  {
    id: 'sporting-goods',
    name: 'Sporting Goods',
    description: 'Sports and fitness equipment',
  },
  {
    id: 'footwear',
    name: 'Footwear',
    description: 'Shoes and related accessories',
  },
  {
    id: 'salon',
    name: 'Salon',
    description: 'Hair and beauty salon services',
  },
  {
    id: 'home-living',
    name: 'Home & Living',
    description: 'Home improvement and decor',
  },
  {
    id: 'food-beverage',
    name: 'Food & Beverage',
    description: 'Food and drink products',
  }
]

export default function BusinessTypeSelector() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { businessType, business_profile } = useAppSelector(state => state.onboarding)
  const [selectedType, setSelectedType] = useState(businessType || '')

  const displayName = business_profile?.company_name || 'there'

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId)
    dispatch(updateBusinessType(typeId))
  }

  const handleContinue = () => {
    if (selectedType) {
      dispatch(nextStep())
      navigate('/onboarding/step-2')
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Welcome Section - CHANGED: Replaced emoji with SVG */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome {displayName}! Let's set up your business
        </h1>
        <p className="text-lg text-gray-600">
          Setting up {displayName} for success
        </p>
      </div>

      {/* Question */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-8">What type of business do you run?</h2>
      </div>

      {/* Business Type Grid - CHANGED: Replaced emoji icons with SVG */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        {businessTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => handleTypeSelect(type.id)}
            className={`p-6 rounded-xl border-2 transition-all hover:shadow-md ${
              selectedType === type.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className={`mb-3 ${selectedType === type.id ? 'text-blue-600' : 'text-gray-600'}`}>
                {businessTypeIcons[type.id]}
              </div>
              <h3 className={`font-medium text-sm ${
                selectedType === type.id ? 'text-blue-700' : 'text-gray-900'
              }`}>
                {type.name}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          disabled={!selectedType}
          className={`px-8 py-3 rounded-lg font-medium transition-colors ${
            selectedType
              ? 'bg-shoptimism-olive text-white hover:bg-green-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue
        </button>
      </div>
    </div>
  )
}
