import React, { useState, useMemo, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../store/hooks'
import { saveBusinessProfile } from '../store/onboardingSlice'
import * as FlagIcons from 'country-flag-icons/react/1x1'


const countries = [
  { code: 'IN', name: 'India', phone: '91', apiCode: 'india' },
  { code: 'US', name: 'United States of America', phone: '1', apiCode: 'usa' },
  { code: 'GB', name: 'United Kingdom', phone: '44', apiCode: 'uk' },
  { code: 'CN', name: 'China', phone: '86', apiCode: 'china' },
  { code: 'JP', name: 'Japan', phone: '81', apiCode: 'japan' },
  { code: 'DE', name: 'Germany', phone: '49', apiCode: 'germany' },
  { code: 'FR', name: 'France', phone: '33', apiCode: 'france' },
  { code: 'IT', name: 'Italy', phone: '39', apiCode: 'italy' },
  { code: 'ES', name: 'Spain', phone: '34', apiCode: 'spain' },
  { code: 'AU', name: 'Australia', phone: '61', apiCode: 'australia' },
]


export default function Welcome(){
  const navigate = useNavigate()
  const dispatch = useAppDispatch()


  const [yourName, setYourName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [website, setWebsite] = useState('')
  const [countryCode, setCountryCode] = useState('91')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [websiteError, setWebsiteError] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(countries[0])
  const [countrySearch, setCountrySearch] = useState('')
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false)


  const countryDropdownRef = useRef<HTMLDivElement>(null)


  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])


  const filteredCountries = useMemo(() => {
    if (!countrySearch) return countries
    const search = countrySearch.toLowerCase()
    return countries.filter(country => 
      country.name.toLowerCase().includes(search) || 
      country.code.toLowerCase().includes(search)
    )
  }, [countrySearch])


  const validateWebsite = (value: string) => {
    try {
      const urlWithProtocol = value.startsWith('http://') || value.startsWith('https://') 
        ? value 
        : `https://${value}`
      new URL(urlWithProtocol)
      return true
    } catch {
      return false
    }
  }


  const FlagIcon = FlagIcons[selectedCountry.code as keyof typeof FlagIcons]


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()


    const trimmedWebsite = website.trim()
    if (!yourName.trim() || !businessName.trim() || !trimmedWebsite || !phoneNumber.trim()){
      alert('Please fill all required fields')
      return
    }


    if (!validateWebsite(trimmedWebsite)){
      setWebsiteError('Please enter a valid website URL')
      return
    }


    const websiteUrl = trimmedWebsite.startsWith('http://') || trimmedWebsite.startsWith('https://') ? trimmedWebsite : `https://${trimmedWebsite}`
    const fullPhone = `${countryCode}${phoneNumber}`


    dispatch(saveBusinessProfile({
      business_profile: {
        business_type: '',
        company_name: businessName,
        website_url: websiteUrl,
        industry: '',
        business_email: '',
        contact_phone: fullPhone,
        store_location: '',
        country: selectedCountry.apiCode,
      },
      user_name: yourName,
    }))


    navigate('/onboarding/step-1')
  }


  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="p-8 w-full landing-left">
          <h1 className="text-4xl font-extrabold text-center">Welcome to Shoptimism</h1>
          <p className="text-center text-gray-600 mt-2">Let's turn visitors into customers</p>


          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Your Name *</label>
                <input value={yourName} onChange={e=>setYourName(e.target.value)} placeholder="Your name" className="w-full border p-2 rounded-md mt-1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Enter Business Name *</label>
                <input value={businessName} onChange={e=>setBusinessName(e.target.value)} placeholder="Business Name" className="w-full border p-2 rounded-md mt-1" />
              </div>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Website *</label>
                <input value={website} onChange={e=>{ setWebsite(e.target.value); setWebsiteError('') }} placeholder="Enter your website" className="w-full border p-2 rounded-md mt-1" />
                {websiteError && <div className="text-red-600 text-sm mt-1">{websiteError}</div>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
                <div className="flex mt-1 w-full">
                  <div className="w-[120px]">
                    <select value={countryCode} onChange={e=>{
                      const country = countries.find(c => c.phone === e.target.value)
                      if (country) {
                        setCountryCode(country.phone)
                        setSelectedCountry(country)
                      }
                    }} className="w-full border p-2 rounded-l-md bg-white">
                      {countries.map(country => (
                        <option key={country.code} value={country.phone}>
                          +{country.phone}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input value={phoneNumber} onChange={e=>setPhoneNumber(e.target.value.replace(/\D/g, ''))} placeholder="1234567890" className="w-full border-l-0 border p-2 rounded-r-md" />
                </div>
              </div>
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700">Country *</label>
              <div className="relative mt-1" ref={countryDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                  className="w-full text-left border p-2 rounded-md bg-white flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    {FlagIcon && <FlagIcon className="w-5 h-5" />}
                    {selectedCountry.name}
                  </span>
                  <span className="text-gray-400">▼</span>
                </button>
                
                {isCountryDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg">
                    <input
                      type="text"
                      placeholder="Search countries..."
                      value={countrySearch}
                      onChange={e => setCountrySearch(e.target.value)}
                      className="w-full p-2 border-b"
                      onClick={e => e.stopPropagation()}
                    />
                    <div className="max-h-48 overflow-auto">
                      {filteredCountries.map(country => {
                        const CountryFlag = FlagIcons[country.code as keyof typeof FlagIcons]
                        return (
                          <button
                            key={country.code}
                            type="button"
                            className="w-full p-2 text-left hover:bg-gray-100 flex items-center gap-2"
                            onClick={() => {
                              setSelectedCountry(country)
                              setCountryCode(country.phone)
                              setIsCountryDropdownOpen(false)
                            }}
                          >
                            {CountryFlag && <CountryFlag className="w-5 h-5" />}
                            <span>{country.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>


            <div>
              <button className="w-full bg-shoptimism-olive hover:bg-[#3a4a1c] text-white py-3 rounded-md">Get Started</button>
            </div>
          </form>
        </div>
      </div>


      <div className="flex-1 flex items-center justify-center bg-shoptimism-main-bg p-8">
        <div className="w-full preview-right">
          <h2 className="text-2xl font-bold text-center">Shoptimism is an end to end AI solution</h2>
          <div className="mt-6 bg-white rounded-xl shadow p-6">
            <div className="text-sm text-gray-500 text-center py-2">AI Product Expert</div>
            <div className="space-y-4 mt-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white">A</div>
                <div className="bg-gray-100 p-3 rounded">Hi, I'm Reva your AI product expert.</div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white">A</div>
                <div className="bg-gray-100 p-3 rounded">I can help find the perfect product for you!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
