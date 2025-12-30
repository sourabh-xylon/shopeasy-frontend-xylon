import React, { useEffect, useState } from 'react';
import { useTenantId } from '../hooks/useTenantId';
import { message } from 'antd';


interface ProductExpertConfig {
  lead_gen_options: string[];
  lead_gen_occurance: string | null;
  recommendation_feature: string;
  cta_feature: string;
  cta_fields: string[];
  cta_message: string | null;
  feedback_feature: 'enabled' | 'disabled';
  fallback_message: string | null;
}


const ProductExpertManagement: React.FC = () => {
  const tenantId = useTenantId();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [config, setConfig] = useState<ProductExpertConfig>({
    lead_gen_options: [],
    lead_gen_occurance: null,
    recommendation_feature: 'disabled',
    cta_feature: 'disabled',
    cta_fields: [],
    cta_message: '',
    feedback_feature: 'disabled',
    fallback_message: ''
  });

  const [availableLeadGenOptions, setAvailableLeadGenOptions] = useState<string[]>([]);
  const [availableCtaOptions, setAvailableCtaOptions] = useState<string[]>([]);


  const fetchConfig = async () => {
    if (!tenantId) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching config for tenant:', tenantId);
      
      // Fetch current config
      const configResponse = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/product_expert/get_the_product_expert_management/${tenantId}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
        }
      );

      // Fetch available options - CHANGED: tenant_id as query parameter
      const optionsResponse = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/quiz/find_your_ideal_quiz_profile?tenant_id=${tenantId}`,
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (configResponse.ok && optionsResponse.ok) {
        const configData = await configResponse.json();
        const optionsData = await optionsResponse.json();
        
        console.log('✅ Fetched config from API:', configData);
        console.log('✅ Fetched options from API:', optionsData);
        
        setConfig({
          lead_gen_options: Array.isArray(configData.lead_gen_options) ? configData.lead_gen_options : [],
          lead_gen_occurance: configData.lead_gen_occurance || null,
          recommendation_feature: configData.recommendation_feature === 'enabled' ? 'enabled' : 'disabled',
          cta_feature: configData.cta_feature === 'enabled' ? 'enabled' : 'disabled',
          cta_fields: Array.isArray(configData.cta_fields) ? configData.cta_fields : [],
          cta_message: configData.cta_message || '',
          feedback_feature: configData.feedback_feature === 'enabled' ? 'enabled' : 'disabled',
          fallback_message: configData.fallback_message || ''
        });

        // Set available options from the new API
        if (Array.isArray(optionsData.all_lead_gen_fields)) {
          setAvailableLeadGenOptions(optionsData.all_lead_gen_fields);
        }
        if (Array.isArray(optionsData.recommended_cta_fields)) {
          setAvailableCtaOptions(optionsData.recommended_cta_fields);
        }
        
        message.success('Configuration loaded successfully');
      } else if (configResponse.status === 404) {
        console.log('📄 No existing configuration found, using defaults');
        
        // Still fetch available options even if no config exists
        if (optionsResponse.ok) {
          const optionsData = await optionsResponse.json();
          if (Array.isArray(optionsData.all_lead_gen_fields)) {
            setAvailableLeadGenOptions(optionsData.all_lead_gen_fields);
          }
          if (Array.isArray(optionsData.recommended_cta_fields)) {
            setAvailableCtaOptions(optionsData.recommended_cta_fields);
          }
        }
        
        message.info('No existing configuration found. Please configure your settings.');
      } else {
        throw new Error(`Failed to load configuration (${configResponse.status})`);
      }
    } catch (err) {
      console.error('❌ Error fetching configuration:', err);
      setError(err instanceof Error ? err.message : 'Failed to load configuration');
      message.error('Failed to load configuration. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  const saveConfig = async () => {
    if (!tenantId) {
      message.error('No tenant ID found');
      return;
    }
    
    try {
      setUpdating(true);
      setError(null);
      
      console.log('💾 Saving config:', config);
      
      const response = await fetch(
        `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/product_expert/update_the_product_expert_management/${tenantId}`,
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(config)
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Save result:', result);
        message.success(result.message || 'Configuration saved successfully');
      } else {
        const errorText = await response.text();
        console.error('❌ Save failed:', errorText);
        throw new Error(`Save failed: ${errorText}`);
      }
    } catch (err) {
      console.error('❌ Error saving configuration:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to save configuration';
      setError(errorMessage);
      message.error(errorMessage);
    } finally {
      setUpdating(false);
    }
  };


  useEffect(() => {
    fetchConfig();
  }, [tenantId]);


  const updateField = (field: keyof ProductExpertConfig, value: any) => {
    console.log(`🔧 Updating ${field}:`, value);
    setConfig(prev => ({ ...prev, [field]: value }));
  };


  const toggleLeadGenOption = (option: string) => {
    const newOptions = config.lead_gen_options.includes(option)
      ? config.lead_gen_options.filter(o => o !== option)
      : [...config.lead_gen_options, option];
    
    updateField('lead_gen_options', newOptions);
  };


  const toggleCtaField = (field: string) => {
    const newFields = config.cta_fields.includes(field)
      ? config.cta_fields.filter(f => f !== field)
      : [...config.cta_fields, field];
    
    updateField('cta_fields', newFields);
  };


  const Toggle = ({ enabled, onChange }: { enabled: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        enabled ? 'bg-blue-600' : 'bg-gray-200'
      }`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        enabled ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );


  if (!tenantId) {
    return (
      <div className="flex justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-md">
            <strong>No Tenant ID:</strong> Please complete onboarding to access management settings.
          </div>
        </div>
      </div>
    );
  }


  if (loading) {
    return (
      <div className="bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">AI Product Expert Management</h2>
            <p className="text-gray-600 mb-6">Configure and customize your AI Product Expert settings</p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-3 text-sm">Loading configuration...</p>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="bg-gray-50">
      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Product Expert Management</h1>
            <p className="text-gray-600 text-sm">Configure and customize your AI Product Expert settings</p>
          </div>


          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="ml-2">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}


          {/* Main Card */}
          <div className="bg-white rounded-xl shadow-lg">
            {/* Lead Generation */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Lead Generation Options</h2>
                  <p className="text-xs text-gray-600 mt-1">Collect customer information to build your prospect database</p>
                </div>
                <Toggle
                  enabled={config.lead_gen_options.length > 0}
                  onChange={() => {
                    if (config.lead_gen_options.length > 0) {
                      updateField('lead_gen_options', []);
                      updateField('lead_gen_occurance', null);
                    } else {
                      updateField('lead_gen_options', availableLeadGenOptions);
                      updateField('lead_gen_occurance', 'start');
                    }
                  }}
                />
              </div>


              {config.lead_gen_options.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">Select which lead information to collect:</p>
                    <div className="space-y-2">
                      {availableLeadGenOptions.map((option) => (
                        <label key={option} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.lead_gen_options.includes(option)}
                            onChange={() => toggleLeadGenOption(option)}
                            className="w-3 h-3 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-xs font-medium text-gray-900 flex-1 capitalize">{option.replace('_', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>


                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">When should lead generation occur?</p>
                    <div className="space-y-2">
                      <label className="flex items-start gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="leadGenOccurance"
                          checked={config.lead_gen_occurance === 'start'}
                          onChange={() => updateField('lead_gen_occurance', 'start')}
                          className="w-3 h-3 text-blue-600 border-gray-300 focus:ring-blue-500 mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="text-xs font-medium text-gray-900">At the beginning of engagement</div>
                          <p className="text-xs text-gray-600 mt-0.5">Collect information before providing product guidance</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="leadGenOccurance"
                          checked={config.lead_gen_occurance === 'end'}
                          onChange={() => updateField('lead_gen_occurance', 'end')}
                          className="w-3 h-3 text-blue-600 border-gray-300 focus:ring-blue-500 mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="text-xs font-medium text-gray-900">After delivering product guidance</div>
                          <p className="text-xs text-gray-600 mt-0.5">Provide value first, then collect contact information</p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>


            {/* Product Recommendations */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Product Recommendations</h2>
                  <p className="text-xs text-gray-600 mt-1">Enable AI-powered product recommendations based on customer needs</p>
                </div>
                <Toggle
                  enabled={config.recommendation_feature === 'enabled'}
                  onChange={() => updateField('recommendation_feature', config.recommendation_feature === 'enabled' ? 'disabled' : 'enabled')}
                />
              </div>


              {config.recommendation_feature === 'enabled' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <div className="text-blue-600 mt-0.5">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-blue-800">AI Recommendations Active</h3>
                      <p className="text-xs text-blue-700 mt-0.5">Your product expert will analyze customer needs and recommend suitable products.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>


            {/* Call to Action */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Call to Action (CTA) Options</h2>
                  <p className="text-xs text-gray-600 mt-1">Add call-to-action buttons to encourage customer engagement</p>
                </div>
                <Toggle
                  enabled={config.cta_feature === 'enabled'}
                  onChange={() => updateField('cta_feature', config.cta_feature === 'enabled' ? 'disabled' : 'enabled')}
                />
              </div>


              {config.cta_feature === 'enabled' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">Select call-to-action options:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {availableCtaOptions.map(field => (
                        <label key={field} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.cta_fields.includes(field)}
                            onChange={() => toggleCtaField(field)}
                            className="w-3 h-3 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-xs font-medium text-gray-900">{field}</span>
                        </label>
                      ))}
                    </div>
                  </div>


                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">CTA Message</label>
                    <textarea
                      value={config.cta_message || ''}
                      onChange={(e) => updateField('cta_message', e.target.value)}
                      rows={2}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-xs"
                      placeholder="Enter the message to display with call-to-action buttons"
                    />
                    <p className="text-xs text-gray-500 mt-1">This message will appear when presenting call-to-action options</p>
                  </div>
                </div>
              )}
            </div>


            {/* Feedback Feature */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Customer Feedback Collection</h2>
                  <p className="text-xs text-gray-600 mt-1">Collect customer satisfaction feedback at the end of each engagement</p>
                </div>
                <Toggle
                  enabled={config.feedback_feature === 'enabled'}
                  onChange={() => updateField('feedback_feature', config.feedback_feature === 'enabled' ? 'disabled' : 'enabled')}
                />
              </div>


              {config.feedback_feature === 'enabled' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <div className="text-green-600 mt-0.5">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                        <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-green-800">Feedback Collection Active</h3>
                      <p className="text-xs text-green-700 mt-0.5">Customers will be asked to rate their experience with a 5-star rating system.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>


            {/* Fallback Message */}
            <div className="p-6 border-b border-gray-100">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">Fallback Message</h2>
                <p className="text-xs text-gray-600 mt-1">Message displayed when the AI cannot understand or respond to a query</p>
              </div>


              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Fallback Message</label>
                <textarea
                  value={config.fallback_message || ''}
                  onChange={(e) => updateField('fallback_message', e.target.value)}
                  rows={2}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-xs"
                  placeholder="Enter the message to display when AI cannot provide a relevant response"
                />
                <p className="text-xs text-gray-500 mt-1">This message will be displayed when the AI cannot provide a relevant response</p>
              </div>
            </div>


            {/* Save Button */}
            <div className="p-6 bg-white">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">Save Configuration</h2>
                <p className="text-xs text-gray-600">Apply your changes to the AI Product Expert</p>
              </div>


              <button
                onClick={saveConfig}
                disabled={updating}
                className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  updating 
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


export default ProductExpertManagement;
