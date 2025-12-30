import React, { useEffect, useState } from 'react';
import { useTenantId } from '../hooks/useTenantId';
import { message } from 'antd';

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

// 6 color schemes
const quickColorSchemes: ColorScheme[] = [
  { id: 'professional-blue', name: 'Professional Blue', color: '#3B82F6' },
  { id: 'nature-green', name: 'Nature Green', color: '#10B981' },
  { id: 'energetic-orange', name: 'Energetic Orange', color: '#F59E0B' },
  { id: 'modern-gray', name: 'Modern Gray', color: '#6B7280' },
  { id: 'creative-purple', name: 'Creative Purple', color: '#8B5CF6' },
  { id: 'fresh-teal', name: 'Fresh Teal', color: '#14B8A6' }
];

// 4 personalities
const aiPersonalities: AIPersonality[] = [
  { id: 'friendly-expert', name: 'Friendly Expert', description: 'Warm, approachable, and knowledgeable' },
  { id: 'professional-advisor', name: 'Professional Advisor', description: 'Formal, authoritative, and trustworthy' },
  { id: 'casual-helper', name: 'Casual Helper', description: 'Relaxed, conversational, and fun' },
  { id: 'luxury-concierge', name: 'Luxury Concierge', description: 'Sophisticated, exclusive, and premium' }
];

// Chatbot positions
const chatbotPositions = [
  { id: 'left', name: 'Left', description: 'Bottom left corner' },
  { id: 'center', name: 'Center', description: 'Bottom center' },
  { id: 'right', name: 'Right', description: 'Bottom right corner' }
];

// Chatbot icons
const chatbotIcons = [
  { id: 'message-circle', name: 'Message Circle' },
  { id: 'lightning', name: 'Lightning' },
  { id: 'upload-custom', name: 'Upload Custom' }
];

const BrandingSettings: React.FC = () => {
  const tenantId = useTenantId();
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    bot_name: 'Reva',
    greeting_message: "Hi there! I'm here to help you find the perfect products. What are you looking for today?",
    ai_personality: 'friendly-expert',
    colour_code: '#3B82F6',
    chatbot_position_on_screen: 'right',
    nudge_message: 'Need help finding something? Chat with me!',
  });

  const [colorSelectionMode, setColorSelectionMode] = useState<'quick' | 'custom'>('quick');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [chatIconFile, setChatIconFile] = useState<File | null>(null);
  const [selectedChatIcon, setSelectedChatIcon] = useState('message-circle');

  // Hide body scrollbar on mount, restore on unmount
  useEffect(() => {
    // Hide body scrollbar
    document.body.style.overflow = 'hidden';
    
    // Cleanup function to restore scrollbar
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Upload logo function
  const uploadLogo = async (file: File) => {
    if (!tenantId) return null;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/upload-logo/${tenantId}`,
        {
          method: 'POST',
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error('Failed to upload logo');
      }

      const result = await response.json();
      return result.key;
    } catch (error) {
      console.error('Error uploading logo:', error);
      message.error('Failed to upload logo');
      return null;
    }
  };

  // Upload chat icon function
  const uploadChatIcon = async (file: File) => {
    if (!tenantId) return null;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/upload-chat-icon/${tenantId}`,
        {
          method: 'POST',
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error('Failed to upload chat icon');
      }

      const result = await response.json();
      return result.key;
    } catch (error) {
      console.error('Error uploading chat icon:', error);
      message.error('Failed to upload chat icon');
      return null;
    }
  };

  // Fetch existing branding data using GET endpoint
  const fetchBrandingData = async () => {
    if (!tenantId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/branding/get_product_expert_branding/${tenantId}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
        }
      );
      
      if (response.status === 404) {
        console.log('No existing branding data found, using defaults');
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to load branding data (${response.status})`);
      }
      
      const data = await response.json();
      
      setFormData({
        bot_name: data.bot_name || 'Reva',
        greeting_message: data.greeting_message || "Hi there! I'm here to help you find the perfect products. What are you looking for today?",
        ai_personality: data.ai_personality || 'friendly-expert',
        colour_code: data.colour_code || '#3B82F6',
        chatbot_position_on_screen: data.chatbot_position_on_screen || 'right',
        nudge_message: data.nudge_message || 'Need help finding something? Chat with me!',
      });
      
      message.success('Branding settings loaded successfully');
    } catch (err) {
      console.error('Error fetching branding data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load branding data';
      setError(errorMessage);
      message.error('Using default settings. You can customize them below.');
    } finally {
      setLoading(false);
    }
  };

  // Update branding data using POST endpoint
  const updateBrandingData = async () => {
    if (!tenantId) {
      message.error('No tenant ID found');
      return;
    }
    
    setUpdating(true);
    setError(null);
    
    try {
      // Upload logo if selected
      let logoKey = null;
      if (logoFile) {
        logoKey = await uploadLogo(logoFile);
        if (!logoKey) {
          setUpdating(false);
          return;
        }
      }

      // Upload chat icon if selected
      let chatIconKey = null;
      if (chatIconFile && selectedChatIcon === 'upload-custom') {
        chatIconKey = await uploadChatIcon(chatIconFile);
        if (!chatIconKey) {
          setUpdating(false);
          return;
        }
      }

      const response = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/branding/update_product_expert_branding/${tenantId}`,
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            ...(logoKey && { logo_key: logoKey }),
            ...(chatIconKey && { chat_icon_key: chatIconKey }),
            ...(selectedChatIcon !== 'upload-custom' && { chat_icon: selectedChatIcon })
          })
        }
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Update failed (${response.status}): ${errorText}`);
      }
      
      const result = await response.json();
      
      setFormData({
        bot_name: result.bot_name,
        greeting_message: result.greeting_message,
        ai_personality: result.ai_personality,
        colour_code: result.colour_code,
        chatbot_position_on_screen: result.chatbot_position_on_screen,
        nudge_message: result.nudge_message,
      });
      
      message.success(result.message || 'Branding settings saved successfully');
      
    } catch (err) {
      console.error('Error updating branding data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to save branding settings';
      setError(errorMessage);
      message.error(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    if (tenantId) {
      fetchBrandingData();
    }
  }, [tenantId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type and size
      const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml'];
      const maxSize = 2 * 1024 * 1024; // 2MB

      if (!validTypes.includes(file.type)) {
        message.error('Please upload a PNG, JPG, or SVG file');
        return;
      }

      if (file.size > maxSize) {
        message.error('File size must be less than 2MB');
        return;
      }

      setLogoFile(file);
      message.success('Logo selected for upload');
    }
  };

  const handleChatIconUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type and size
      const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml'];
      const maxSize = 2 * 1024 * 1024; // 2MB

      if (!validTypes.includes(file.type)) {
        message.error('Please upload a PNG, JPG, or SVG file');
        return;
      }

      if (file.size > maxSize) {
        message.error('File size must be less than 2MB');
        return;
      }

      setChatIconFile(file);
      setSelectedChatIcon('upload-custom');
      message.success('Chat icon selected for upload');
    }
  };

  if (!tenantId) {
    return (
      <div className="h-screen overflow-y-auto">
        <div className="flex justify-center p-4">
          <div className="w-full max-w-2xl">
            <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-md">
              <strong>No Tenant ID:</strong> Please complete onboarding to access branding settings.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-y-auto">
      <div className="flex justify-center p-4">
        <div className="w-full max-w-2xl space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Product Expert Branding</h1>
            <p className="text-gray-600 mt-2">Customize your AI Product Expert's appearance and behavior</p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Main Content */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading branding settings...</p>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                {/* AI Product Expert Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI Product Expert Name
                  </label>
                  <input
                    type="text"
                    value={formData.bot_name}
                    onChange={(e) => handleInputChange('bot_name', e.target.value)}
                    placeholder="Reva"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Choose a name for your AI assistant (default: Reva)</p>
                </div>

                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo Upload (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <div className="space-y-2">
                      <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <div>
                        <label htmlFor="logo-upload" className="cursor-pointer">
                          <span className="text-blue-600 hover:text-blue-500 font-medium">Click to upload</span>
                          <span className="text-gray-500"> your logo</span>
                        </label>
                        <input
                          id="logo-upload"
                          type="file"
                          className="sr-only"
                          accept=".png,.jpg,.jpeg,.svg"
                          onChange={handleLogoUpload}
                        />
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG or SVG (MAX. 2MB)</p>
                      {logoFile && (
                        <p className="text-sm text-green-600 font-medium">{logoFile.name} selected</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Color Scheme */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Product Expert Color Scheme
                  </label>
                  
                  <div className="flex mb-3 bg-gray-100 rounded-md p-1">
                    <button
                      type="button"
                      onClick={() => setColorSelectionMode('quick')}
                      className={`flex-1 py-1.5 px-3 rounded text-sm font-medium transition-colors ${
                        colorSelectionMode === 'quick' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                      }`}
                    >
                      Quick Options
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorSelectionMode('custom')}
                      className={`flex-1 py-1.5 px-3 rounded text-sm font-medium transition-colors ${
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
                          onClick={() => handleInputChange('colour_code', scheme.color)}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                            formData.colour_code === scheme.color ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div 
                            className="w-6 h-6 rounded-full mx-auto mb-2" 
                            style={{ backgroundColor: scheme.color }} 
                          />
                          <div className="text-xs font-medium text-gray-900 text-center">{scheme.name}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {colorSelectionMode === 'custom' && (
                    <div className="p-3 rounded-lg border-2 border-blue-500 bg-blue-50">
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={formData.colour_code}
                          onChange={(e) => handleInputChange('colour_code', e.target.value)}
                          className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900 mb-2">Custom Color</div>
                          <input
                            type="text"
                            value={formData.colour_code}
                            onChange={(e) => handleInputChange('colour_code', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="#3B82F6"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-2">Choose a color scheme that matches your brand identity and appeals to your customers</p>
                </div>

                {/* AI Personality */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">AI Personality</label>
                  <div className="space-y-2">
                    {aiPersonalities.map((personality) => (
                      <label
                        key={personality.id}
                        className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
                          formData.ai_personality === personality.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="aiPersonality"
                          value={personality.id}
                          checked={formData.ai_personality === personality.id}
                          onChange={() => handleInputChange('ai_personality', personality.id)}
                          className="w-4 h-4 text-blue-600 mt-0.5"
                        />
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{personality.name}</div>
                          <p className="text-xs text-gray-600">{personality.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Greeting Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Greeting Message
                  </label>
                  <textarea
                    value={formData.greeting_message}
                    onChange={(e) => handleInputChange('greeting_message', e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Hi there! I'm here to help you find the perfect products. What are you looking for today?"
                  />
                  <p className="text-xs text-gray-500 mt-1">This message will greet customers when they start chatting with Reva</p>
                </div>

                {/* Chatbot Display Settings */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Chatbot Display Settings</h3>
                  
                  {/* Chatbot Position */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Chatbot Position on Screen</label>
                    <div className="grid grid-cols-3 gap-2">
                      {chatbotPositions.map((position) => (
                        <button
                          key={position.id}
                          type="button"
                          onClick={() => handleInputChange('chatbot_position_on_screen', position.id)}
                          className={`p-2 text-center border rounded-lg text-xs transition-all ${
                            formData.chatbot_position_on_screen === position.id
                              ? 'bg-blue-50 border-blue-500 text-blue-700'
                              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <div className="font-medium">{position.name}</div>
                          <div className="text-xs mt-0.5">{position.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nudge Message */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nudge Message</label>
                    <input
                      type="text"
                      value={formData.nudge_message}
                      onChange={(e) => handleInputChange('nudge_message', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Need help finding something? Chat with me!"
                    />
                    <p className="text-xs text-gray-500 mt-1">This message appears to encourage users to start a conversation</p>
                  </div>

                  {/* Chatbot Icon */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Chatbot Icon</label>
                    <div className="grid grid-cols-3 gap-3">
                      {/* Message Circle */}
                      <div
                        onClick={() => setSelectedChatIcon('message-circle')}
                        className={`p-3 border-2 rounded-lg cursor-pointer text-center transition-all ${
                          selectedChatIcon === 'message-circle' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <div className="text-xs font-medium">Message Circle</div>
                      </div>

                      {/* Lightning */}
                      <div
                        onClick={() => setSelectedChatIcon('lightning')}
                        className={`p-3 border-2 rounded-lg cursor-pointer text-center transition-all ${
                          selectedChatIcon === 'lightning' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <div className="text-xs font-medium">Lightning</div>
                      </div>

                      {/* Upload Custom */}
                      <div className={`p-3 border-2 rounded-lg cursor-pointer text-center transition-all ${
                        selectedChatIcon === 'upload-custom' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                      }`}>
                        <label htmlFor="chat-icon-upload" className="cursor-pointer">
                          <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <div className="text-xs font-medium">Upload Custom</div>
                          <input
                            id="chat-icon-upload"
                            type="file"
                            className="sr-only"
                            accept=".png,.jpg,.jpeg,.svg"
                            onChange={handleChatIconUpload}
                          />
                        </label>
                        {chatIconFile && (
                          <p className="text-xs text-green-600 mt-1 truncate">{chatIconFile.name}</p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Choose an icon that represents your chatbot or upload your own custom icon</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Save Changes Button */}
            <div className="p-6 bg-white">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">Save Branding Settings</h2>
                <p className="text-xs text-gray-600">Apply your branding changes to the AI Product Expert</p>
              </div>

              <button
                onClick={updateBrandingData}
                disabled={updating || loading}
                className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  updating || loading 
                    ? 'bg-gray-400 text-white cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {updating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandingSettings;
