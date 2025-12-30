import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { nextStep, setAIPersonality, setTenantId, debugLogState, initializeFromStorage } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';
import { useLogo } from '../../hooks/useApi';
import { useTenantId } from '../../hooks/useTenantId';


interface ColorScheme {
  id: string;
  name: string;
  color: string;
}


interface AIPersonality {
  id: string;
  name: string;
  description: string;
}


const quickColorSchemes: ColorScheme[] = [
  { id: 'professional-blue', name: 'Professional Blue', color: '#3B82F6' },
  { id: 'nature-green', name: 'Nature Green', color: '#10B981' },
  { id: 'energetic-orange', name: 'Energetic Orange', color: '#F59E0B' },
  { id: 'modern-gray', name: 'Modern Gray', color: '#6B7280' },
  { id: 'creative-purple', name: 'Creative Purple', color: '#8B5CF6' },
  { id: 'fresh-teal', name: 'Fresh Teal', color: '#14B8A6' }
];


const aiPersonalities: AIPersonality[] = [
  { id: 'friendly-expert', name: 'Friendly Expert', description: 'Warm, approachable, and knowledgeable' },
  { id: 'professional-advisor', name: 'Professional Advisor', description: 'Formal, authoritative, and trustworthy' },
  { id: 'casual-helper', name: 'Casual Helper', description: 'Relaxed, conversational, and fun' },
  { id: 'luxury-concierge', name: 'Luxury Concierge', description: 'Sophisticated, exclusive, and premium' }
];


const chatbotPositions = [
  { id: 'left', name: 'Left', description: 'Bottom left' },
  { id: 'center', name: 'Center', description: 'Bottom center' },
  { id: 'right', name: 'Right', description: 'Bottom right' }
];


const chatbotIconComponents = {
  'message-circle': (
    <svg className="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  'lightning': (
    <svg className="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  'upload-custom': (
    <svg className="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  )
};


const chatbotIcons = [
  { id: 'message-circle', name: 'Message' },
  { id: 'lightning', name: 'Lightning' },
  { id: 'upload-custom', name: 'Upload Custom' }
];


const DEFAULT_VALUES = {
  botName: 'Reva',
  greetingMessage: "Hi there! I'm here to help you find the perfect products. What are you looking for today?",
  aiPersonality: 'friendly-expert',
  customColor: '#3B82F6',
  chatbotPosition: 'right',
  nudgeMessage: 'Need help finding something? Chat with me!',
  fallbackMessage: "I'm sorry, I didn't understand that. Could you please rephrase your question?"
};


const BrandCustomization: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const onboardingState = useAppSelector((state) => state.onboarding);
  const { uploadLogo, getLogo } = useLogo();
  const tenantId = useTenantId();
  
  const [formData, setFormData] = useState({
    logoUrl: '',
    botName: DEFAULT_VALUES.botName,
    greetingMessage: DEFAULT_VALUES.greetingMessage,
    aiPersonality: DEFAULT_VALUES.aiPersonality,
    colorScheme: 'custom',
    customColor: DEFAULT_VALUES.customColor,
    chatbotPosition: DEFAULT_VALUES.chatbotPosition,
    chatbotIcon: 'message-circle',
    nudgeMessage: DEFAULT_VALUES.nudgeMessage,
    chatIconUrl: '',
    showCustomIconUpload: false
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [chatIconFile, setChatIconFile] = useState<File | null>(null);
  const [colorSelectionMode, setColorSelectionMode] = useState<'quick' | 'custom'>('quick');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');


  useEffect(() => {
    if (!onboardingState.business_profile || !onboardingState.user_name) {
      dispatch(initializeFromStorage());
    }
  }, [dispatch, onboardingState.business_profile, onboardingState.user_name]);


  const getDataFromPreviousSteps = () => {
    return {
      userName: onboardingState.user_name || 'Not provided',
      businessName: onboardingState.business_profile?.company_name || 'Not provided',
      website: onboardingState.business_profile?.website_url || 'Not provided',
      email: onboardingState.business_profile?.business_email || 'Not provided',
      contactNo: onboardingState.business_profile?.contact_phone || '',
      industry: onboardingState.business_profile?.business_type || onboardingState.businessType || '',
      storeLocation: onboardingState.business_profile?.store_location || '',
      country: onboardingState.business_profile?.country || '',
      goals: onboardingState.business_goals?.primary_goals || [],
      traffic: onboardingState.traffic_analytics?.monthly_visitors || '0',
      platform: onboardingState.platform_connection?.platform_name || ''
    };
  };


  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };


  const uploadChatIcon = async (file: File, tenantId: string) => {
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    
    const response = await fetch(`/upload-chat-icon/${tenantId}`, {
      method: 'POST',
      body: formDataUpload,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  };


  const getChatIcon = async (tenantId: string) => {
    const response = await fetch(`/get-chat-icon-base64/${tenantId}`, {
      method: 'GET',
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  };


  const validateRequiredData = () => {
    const errors: string[] = [];
    const data = getDataFromPreviousSteps();
    
    if (data.userName === 'Not provided') {
      errors.push('User name is missing. Please complete the business details step.');
    }
    
    if (data.businessName === 'Not provided') {
      errors.push('Business name is missing. Please complete the business details step.');
    }
    
    if (data.website === 'Not provided') {
      errors.push('Website is missing. Please complete the business details step.');
    }
    
    if (data.email === 'Not provided') {
      errors.push('Business email is missing. Please complete the business details step.');
    }
    
    return errors;
  };


  const callBrandInfoAPI = async (payload: any) => {
    const response = await fetch('https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/onboard/upload_brand_info', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });


    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }


    return response.json();
  };


  const handleUpdateBrandInfo = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = getDataFromPreviousSteps();
      
      console.log('=== DATA FROM PREVIOUS STEPS ===');
      console.log('Data object:', data);
      console.log('==============================');


      const dataErrors = validateRequiredData();
      if (dataErrors.length > 0) {
        setValidationErrors(dataErrors);
        setLoading(false);
        return;
      }
      
      setValidationErrors([]);
      
      const selectedColor = formData.customColor || DEFAULT_VALUES.customColor;
      
      const apiPayload = {
        name: data.userName !== 'Not provided' ? data.userName : '',
        brand_name: data.businessName !== 'Not provided' ? data.businessName : '',
        website: data.website !== 'Not provided' ? data.website : '',
        business_email: data.email !== 'Not provided' ? data.email : '',
        contact_no: data.contactNo,
        industry: data.industry,
        store_location: data.storeLocation,
        country: data.country,
        goals: {
          primary_goals: data.goals
        },
        approximate_traffic_volume: data.traffic,
        catalog_platform: data.platform,
        
        colour_code: selectedColor,
        logo_url: '', // CHANGED: Don't send base64 data
        chat_icon_url: '', // CHANGED: Don't send base64 data
        tone: formData.aiPersonality || DEFAULT_VALUES.aiPersonality,
        bot_name: formData.botName || DEFAULT_VALUES.botName,
        greeting_message: formData.greetingMessage || DEFAULT_VALUES.greetingMessage,
        nudge_message: formData.nudgeMessage || DEFAULT_VALUES.nudgeMessage,
        chatbot_position_on_screen: formData.chatbotPosition || DEFAULT_VALUES.chatbotPosition,
        fallback_message: DEFAULT_VALUES.fallbackMessage
      };


      console.log('=== FINAL API PAYLOAD ===');
      console.log(JSON.stringify(apiPayload, null, 2));
      console.log('========================');


      const aiPersonalityData = {
        personality: formData.aiPersonality || DEFAULT_VALUES.aiPersonality,
        bot_name: formData.botName || DEFAULT_VALUES.botName,
        greeting_message: formData.greetingMessage || DEFAULT_VALUES.greetingMessage,
        color_scheme: selectedColor,
        logo_url: formData.logoUrl,
        nudge_message: formData.nudgeMessage || DEFAULT_VALUES.nudgeMessage,
        chatbot_position: formData.chatbotPosition || DEFAULT_VALUES.chatbotPosition,
        chatbot_icon: formData.chatbotIcon,
        fallback_message: DEFAULT_VALUES.fallbackMessage,
        chat_icon_url: formData.chatIconUrl
      };
      
      dispatch(setAIPersonality(aiPersonalityData));
      
      const result = await callBrandInfoAPI(apiPayload);
      console.log('API Result:', result);
      
      if (result && result.tenant_id) {
        dispatch(setTenantId(result.tenant_id));
        
        if (logoFile) {
          try {
            await uploadLogo(logoFile, result.tenant_id);
            const logoData = await getLogo(result.tenant_id);
            let dataUrl = formData.logoUrl;
            if (typeof logoData === 'string' && logoData.length > 0) {
              const mime = logoData.trim().startsWith('PHN2Zy') ? 'image/svg+xml' : 'image/png';
              dataUrl = `data:${mime};base64,${logoData}`;
            } else if (logoData && (logoData as any).base64) {
              const b64 = (logoData as any).base64 as string;
              const mime = (logoData as any).mimeType || 'image/png';
              dataUrl = `data:${mime};base64,${b64}`;
            }
            if (dataUrl) {
              setFormData((prev) => ({ ...prev, logoUrl: dataUrl }));
              dispatch(setAIPersonality({ ...aiPersonalityData, logo_url: dataUrl }));
            }
          } catch (e) {
            console.warn('Logo upload failed:', e);
          }
        }


        if (chatIconFile) {
          try {
            await uploadChatIcon(chatIconFile, result.tenant_id);
            const chatIconData = await getChatIcon(result.tenant_id);
            if (chatIconData && chatIconData.base64) {
              const chatIconDataUrl = `data:${chatIconData.mimeType};base64,${chatIconData.base64}`;
              setFormData((prev) => ({ ...prev, chatIconUrl: chatIconDataUrl }));
              dispatch(setAIPersonality({ ...aiPersonalityData, chat_icon_url: chatIconDataUrl }));
            }
          } catch (e) {
            console.warn('Chat icon upload failed:', e);
          }
        }


        try {
          const brandInfo = {
            chat_icon_url: formData.chatIconUrl || formData.logoUrl,
            brand_name: data.businessName !== 'Not provided' ? data.businessName : '',
            business_email: data.email !== 'Not provided' ? data.email : '',
          };
          localStorage.setItem('shoptimism_brand_info', JSON.stringify(brandInfo));
        } catch (e) {
          console.warn('Failed to save brand info to localStorage:', e);
        }
      }


      dispatch(nextStep());
      navigate('/onboarding/step-6');
    } catch (error: any) {
      console.error('Failed to update brand info:', error);
      setError(error.message || 'Failed to update brand information. Please try again.');
      setValidationErrors([error.message || 'Failed to update brand information. Please try again.']);
    } finally {
      setLoading(false);
    }
  };


  const handleChatIconChange = (iconId: string) => {
    handleInputChange('chatbotIcon', iconId);
    if (iconId === 'upload-custom') {
      setFormData(prev => ({ ...prev, showCustomIconUpload: true }));
    } else {
      setFormData(prev => ({ ...prev, showCustomIconUpload: false, chatIconUrl: '' }));
      setChatIconFile(null);
    }
  };


  useEffect(() => {
    const fetchExisting = async () => {
      if (!tenantId) return;
      try {
        const logoData = await getLogo(tenantId);
        if (typeof logoData === 'string' && logoData.length > 0) {
          const mime = logoData.trim().startsWith('PHN2Zy') ? 'image/svg+xml' : 'image/png';
          setFormData((prev) => ({ ...prev, logoUrl: `data:${mime};base64,${logoData}` }));
        } else if (logoData && (logoData as any).base64) {
          const b64 = (logoData as any).base64 as string;
          const mime = (logoData as any).mimeType || 'image/png';
          setFormData((prev) => ({ ...prev, logoUrl: `data:${mime};base64,${b64}` }));
        }


        const chatIconData = await getChatIcon(tenantId);
        if (chatIconData && chatIconData.base64) {
          const chatIconDataUrl = `data:${chatIconData.mimeType};base64,${chatIconData.base64}`;
          setFormData((prev) => ({ ...prev, chatIconUrl: chatIconDataUrl, chatbotIcon: 'upload-custom', showCustomIconUpload: true }));
        }
      } catch (e) {
        console.warn('Error fetching existing data:', e);
      }
    };
    fetchExisting();
  }, [tenantId]);


  const handleBack = () => {
    navigate('/onboarding/step-4');
  };


  const currentData = getDataFromPreviousSteps();


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-4 max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Customize Your AI Product Expert</h2>
          <p className="text-xs text-gray-600">Make your AI assistant match your brand and speak in your voice</p>
        </div>


        {/* Error Display */}
        {(error || validationErrors.length > 0) && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
            <div className="flex">
              <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="ml-2">
                {error && <p className="text-xs text-red-800 mb-2">{error}</p>}
                {validationErrors.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-red-800 mb-1">Missing required information:</p>
                    <ul className="text-xs text-red-700 list-disc list-inside">
                      {validationErrors.map((err, index) => (
                        <li key={index}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}


        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-lg mb-4">
          <div className="p-4">
            <div className="space-y-4">
              {/* AI Product Expert Name */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">AI Product Expert Name</label>
                <input
                  type="text"
                  value={formData.botName}
                  onChange={(e) => handleInputChange('botName', e.target.value)}
                  placeholder={DEFAULT_VALUES.botName}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-0.5">Choose a name for your AI assistant (default: {DEFAULT_VALUES.botName})</p>
              </div>


              {/* Logo Upload */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Logo Upload (Optional)</label>
                <div className="border-2 border-dashed border-gray-300 rounded p-3 text-center hover:border-gray-400">
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.svg"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setLogoFile(file);
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          handleInputChange('logoUrl', ev.target?.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label htmlFor="logo-upload" className="cursor-pointer">
                    <svg className="w-8 h-8 text-gray-400 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <div className="text-xs text-gray-600">
                      <span className="font-medium text-blue-600">Click to upload</span> your logo
                    </div>
                    <div className="text-xs text-gray-500">PNG, JPG or SVG (MAX. 2MB)</div>
                  </label>
                </div>
                {formData.logoUrl && (
                  <div className="mt-1 flex items-center gap-2">
                    <img src={formData.logoUrl} alt="Logo preview" className="h-8 w-8 object-contain rounded" />
                    <span className="text-xs text-gray-500">Preview</span>
                  </div>
                )}
              </div>


              {/* Color Scheme */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Product Expert Color Scheme</label>
                
                <div className="flex mb-2 bg-gray-100 rounded p-0.5">
                  <button
                    type="button"
                    onClick={() => setColorSelectionMode('quick')}
                    className={`flex-1 py-1 px-2 rounded text-xs font-medium ${
                      colorSelectionMode === 'quick' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                    }`}
                  >
                    Quick Options
                  </button>
                  <button
                    type="button"
                    onClick={() => setColorSelectionMode('custom')}
                    className={`flex-1 py-1 px-2 rounded text-xs font-medium ${
                      colorSelectionMode === 'custom' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                    }`}
                  >
                    Custom Colors
                  </button>
                </div>


                {colorSelectionMode === 'quick' && (
                  <div className="grid grid-cols-3 gap-3">
                    {quickColorSchemes.map((scheme) => (
                      <div
                        key={scheme.id}
                        onClick={() => {
                          handleInputChange('colorScheme', scheme.id);
                          handleInputChange('customColor', scheme.color);
                        }}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                          formData.customColor === scheme.color ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full mx-auto mb-2" style={{ backgroundColor: scheme.color }} />
                        <div className="text-xs font-medium text-gray-900 text-center">{scheme.name}</div>
                      </div>
                    ))}
                  </div>
                )}


                {colorSelectionMode === 'custom' && (
                  <div className="p-2 rounded border-2 border-blue-500 bg-blue-50">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.customColor}
                        onChange={(e) => {
                          handleInputChange('colorScheme', 'custom');
                          handleInputChange('customColor', e.target.value);
                        }}
                        className="w-8 h-8 border rounded cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="text-xs font-medium text-gray-900 mb-1">Custom Color</div>
                        <input
                          type="text"
                          value={formData.customColor}
                          onChange={(e) => handleInputChange('customColor', e.target.value)}
                          className="w-full px-2 py-1 border rounded text-xs"
                          placeholder="#3B82F6"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>


              {/* AI Personality */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">AI Personality</label>
                <div className="space-y-1">
                  {aiPersonalities.map((personality) => (
                    <label
                      key={personality.id}
                      className={`flex items-start p-2 border rounded cursor-pointer ${
                        formData.aiPersonality === personality.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="aiPersonality"
                        value={personality.id}
                        checked={formData.aiPersonality === personality.id}
                        onChange={() => handleInputChange('aiPersonality', personality.id)}
                        className="w-3 h-3 text-blue-600 mt-0.5"
                      />
                      <div className="ml-2">
                        <div className="text-xs font-medium text-gray-900">{personality.name}</div>
                        <p className="text-xs text-gray-600">{personality.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>


              {/* Greeting Message */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Default Greeting Message</label>
                <textarea
                  value={formData.greetingMessage}
                  onChange={(e) => handleInputChange('greetingMessage', e.target.value)}
                  rows={2}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded resize-none text-xs"
                  placeholder={DEFAULT_VALUES.greetingMessage}
                />
                <p className="text-xs text-gray-500 mt-0.5">This message will greet customers when they start chatting</p>
              </div>


              {/* Chatbot Display Settings */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Chatbot Display Settings</label>
                
                {/* Position */}
                <div className="mb-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Position</label>
                  <div className="flex gap-1">
                    {chatbotPositions.map((position) => (
                      <button
                        key={position.id}
                        type="button"
                        onClick={() => handleInputChange('chatbotPosition', position.id)}
                        className={`flex-1 p-1.5 text-center border rounded text-xs ${
                          formData.chatbotPosition === position.id
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium">{position.name}</div>
                        <div className="text-xs">{position.description}</div>
                      </button>
                    ))}
                  </div>
                </div>


                {/* Icon */}
                <div className="mb-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Icon</label>
                  <div className="grid grid-cols-3 gap-1">
                    {chatbotIcons.map((iconType) => (
                      <button
                        key={iconType.id}
                        type="button"
                        onClick={() => handleChatIconChange(iconType.id)}
                        className={`p-2 text-center border rounded text-xs ${
                          formData.chatbotIcon === iconType.id
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {iconType.id === 'upload-custom' && formData.chatIconUrl ? (
                          <img src={formData.chatIconUrl} alt="Custom icon" className="w-6 h-6 mx-auto mb-1 object-contain" />
                        ) : (
                          <div>{chatbotIconComponents[iconType.id as keyof typeof chatbotIconComponents]}</div>
                        )}
                        <div className="font-medium">{iconType.name}</div>
                      </button>
                    ))}
                  </div>


                  {formData.showCustomIconUpload && (
                    <div className="mt-2 p-2 border-2 border-dashed border-blue-300 rounded bg-blue-50">
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.svg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setChatIconFile(file);
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              setFormData(prev => ({ ...prev, chatIconUrl: ev.target?.result as string }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="chat-icon-upload"
                      />
                      <label htmlFor="chat-icon-upload" className="cursor-pointer block text-center">
                        <svg className="w-6 h-6 text-blue-400 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <div className="text-xs text-blue-600">
                          <span className="font-medium">Upload custom icon</span>
                        </div>
                        <div className="text-xs text-blue-500">PNG, JPG or SVG (MAX. 2MB)</div>
                      </label>
                      {formData.chatIconUrl && (
                        <div className="mt-1 flex items-center justify-center gap-2">
                          <img src={formData.chatIconUrl} alt="Chat icon preview" className="h-6 w-6 object-contain rounded" />
                          <span className="text-xs text-blue-600">Preview</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>


                {/* Nudge Message */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nudge Message</label>
                  <input
                    type="text"
                    value={formData.nudgeMessage}
                    onChange={(e) => handleInputChange('nudgeMessage', e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                    placeholder={DEFAULT_VALUES.nudgeMessage}
                  />
                  <p className="text-xs text-gray-500 mt-0.5">Message to encourage users to start chatting</p>
                </div>
              </div>
            </div>
          </div>


          {/* Form Actions */}
          <div className="flex justify-between p-3 border-t bg-white">
            <button
              onClick={handleBack}
              className="px-3 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs"
            >
              Back
            </button>
            
            <button
              onClick={handleUpdateBrandInfo}
              disabled={loading}
              className={`px-4 py-1.5 rounded font-medium text-xs ${
                loading ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {loading ? 'Updating...' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


export default BrandCustomization;
