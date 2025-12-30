import React, { useState, useEffect } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../../hooks/useApi';
import { useTenantId } from '../../hooks/useTenantId';
import type { QuizProfile, QuizProfileSubmission } from '../../utils/types';


const QuizBuilder: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const tenantId = useTenantId();
  const { getQuizProfile, submitQuizProfile, prepareQuiz, loading, error } = useQuiz();


  const [quizProfile, setQuizProfile] = useState<QuizProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  
  const [selectedLeadGenFields, setSelectedLeadGenFields] = useState<string[]>([]);
  const [selectedCtaFields, setSelectedCtaFields] = useState<string[]>([]);
  const [recommendationFeature, setRecommendationFeature] = useState<string>('enabled');
  const [feedbackFeature, setFeedbackFeature] = useState<string>('enabled');
  const [ctaFeature, setCtaFeature] = useState<string>('enabled');
  const [messageWithCta, setMessageWithCta] = useState<string>('');
  const [messageWithRecommendation, setMessageWithRecommendation] = useState<string>('');
  const [leadGenOccurrence, setLeadGenOccurrence] = useState<string>('start');


  useEffect(() => {
    const loadQuizProfile = async () => {
      if (!tenantId) {
        console.error('[QuizBuilder] tenantId missing from store');
        setLoadingProfile(false);
        return;
      }


      try {
        setLoadingProfile(true);
        console.log('[QuizBuilder] Fetching quiz profile for tenant:', tenantId);
        const profile = await getQuizProfile(tenantId);
        console.log('[QuizBuilder] Quiz profile loaded:', profile);
        
        setQuizProfile(profile);
        
        setSelectedLeadGenFields(profile.recommended_lead_gen_fields || []);
        
        if (!profile.all_cta_fields && profile.recommended_cta_fields) {
          (profile as any).all_cta_fields = Array.from(new Set([...(profile.recommended_cta_fields || [])]));
        }
        setSelectedCtaFields(profile.recommended_cta_fields || []);
        
        if (profile.recommended_recommendation_feature) setRecommendationFeature(profile.recommended_recommendation_feature);
        if (profile.recommended_feedback_features) setFeedbackFeature(profile.recommended_feedback_features);
        if (profile.recommended_cta_feature) setCtaFeature(profile.recommended_cta_feature);
        if (profile.message_with_cta) setMessageWithCta(profile.message_with_cta);
        if (profile.message_with_recommendation) setMessageWithRecommendation(profile.message_with_recommendation);
        if (profile.recommended_lead_gen_occurance) setLeadGenOccurrence(profile.recommended_lead_gen_occurance);
        
      } catch (error) {
        console.error('[QuizBuilder] Error loading quiz profile:', error);
      } finally {
        setLoadingProfile(false);
      }
    };


    loadQuizProfile();
  }, [tenantId, getQuizProfile]);


  const handleLeadGenToggle = (field: string) => {
    setSelectedLeadGenFields(prev => 
      prev.includes(field)
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
  };


  const handleGenerateQuiz = async () => {
    if (!tenantId) {
      console.error('Tenant ID not found. Please ensure you have completed the brand setup step.');
      return;
    }


    try {
      const profileSubmission: Omit<QuizProfileSubmission, 'tenant_id'> = {
        selected_lead_gen_fields: selectedLeadGenFields,
        selected_cta_fields: selectedCtaFields,
        recommendation_feature: recommendationFeature,
        feedback_feature: feedbackFeature,
        cta_feature: ctaFeature,
        lead_gen_occurrence: leadGenOccurrence,
        message_with_cta: messageWithCta,
        message_with_recommendation: messageWithRecommendation,
        greeting_message: quizProfile?.greeting_message || ''
      };


      const submitResult = await submitQuizProfile(profileSubmission, tenantId);
      console.log('Quiz profile submitted:', submitResult);


      // ADDED: Submit to product expert management API
      try {
        const managementPayload = {
          lead_gen_options: selectedLeadGenFields,
          lead_gen_occurance: leadGenOccurrence,
          recommendation_feature: recommendationFeature,
          cta_feature: ctaFeature,
          cta_fields: selectedCtaFields,
          cta_message: messageWithCta,
          feedback_feature: feedbackFeature,
          fallback_message: "I'm sorry, I didn't understand that. Could you please rephrase your question?"
        };

        const managementResponse = await fetch(
          `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/product_expert/update_the_product_expert_management/${tenantId}`,
          {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(managementPayload)
          }
        );

        if (managementResponse.ok) {
          const managementResult = await managementResponse.json();
          console.log('Product expert management updated:', managementResult);
        } else {
          console.warn('Failed to update product expert management:', await managementResponse.text());
        }
      } catch (managementError) {
        console.error('Error updating product expert management:', managementError);
      }


      const prepareResult = await prepareQuiz(tenantId);
      console.log('Quiz preparation result:', prepareResult);
      
      if (prepareResult.job_id) {
        localStorage.setItem('quizJobId', prepareResult.job_id);
      }
      if (prepareResult.status) {
        localStorage.setItem('quizStatus', prepareResult.status);
      }


      dispatch(nextStep());
      navigate('/app/simulate');
      
    } catch (error) {
      console.error('Failed to generate quiz:', error);
    }
  };


  const handleBack = () => {
    navigate('/onboarding/step-7');
  };


  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      'name': 'Customer Name',
      'contact_no': 'Phone Number',
      'email_address': 'Email Address'
    };
    return labels[field] || field;
  };


  const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean; onChange: (value: boolean) => void }) => (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        className="sr-only peer"
        checked={enabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
    </label>
  );


  const RecommendedBadge = () => (
    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
      Default 
    </span>
  );


  if (loadingProfile) {
    return (
      <div className="bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Launch Product Expert</h2>
            <p className="text-gray-600 mb-6">Configure how your AI Product Expert will interact with customers and generate leads</p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-gray-500 mt-3 text-sm">Loading configuration...</p>
          </div>
        </div>
      </div>
    );
  }


  if (!quizProfile) {
    return (
      <div className="bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Launch Product Expert</h2>
            <p className="text-gray-600 mb-6">Configure how your AI Product Expert will interact with customers and generate leads</p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600 text-sm mb-3">Failed to load configuration. Please try again.</p>
              <button 
                onClick={() => window.location.reload()} 
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
              >
                Retry
              </button>
            </div>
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Launch Product Expert</h1>
            <p className="text-gray-600 text-sm">Configure how your AI Product Expert will interact with customers and generate leads</p>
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
            {/* Lead Generation Options */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Lead Generation Options</h2>
                  <p className="text-xs text-gray-600 mt-1">Collect customer information to build your prospect database</p>
                </div>
                <ToggleSwitch 
                  enabled={selectedLeadGenFields.length > 0} 
                  onChange={(enabled) => {
                    if (enabled) {
                      setSelectedLeadGenFields(quizProfile.recommended_lead_gen_fields || []);
                    } else {
                      setSelectedLeadGenFields([]);
                    }
                  }}
                />
              </div>


              {selectedLeadGenFields.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">Select which lead information to collect:</p>
                    <div className="space-y-2">
                      {(quizProfile.all_lead_gen_fields || []).map((field) => {
                        const isSelected = selectedLeadGenFields.includes(field);
                        const isRecommended = (quizProfile.recommended_lead_gen_fields || []).includes(field);
                        
                        return (
                          <label key={field} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleLeadGenToggle(field)}
                              className="w-3 h-3 text-green-600 border-gray-300 rounded focus:ring-green-500"
                            />
                            <span className="text-xs font-medium text-gray-900 flex-1">{getFieldLabel(field)}</span>
                            {isRecommended && <RecommendedBadge />}
                          </label>
                        );
                      })}
                    </div>
                  </div>


                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">When should lead generation occur?</p>
                    <div className="space-y-2">
                      <label className="flex items-start gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="leadGenOccurrence"
                          value="start"
                          checked={leadGenOccurrence === 'start'}
                          onChange={() => setLeadGenOccurrence('start')}
                          className="w-3 h-3 text-green-600 border-gray-300 focus:ring-green-500 mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div className="text-xs font-medium text-gray-900">At the beginning of engagement</div>
                          </div>
                          <p className="text-xs text-gray-600 mt-0.5">Collect information before providing product guidance</p>
                        </div>
                      </label>


                      <label className="flex items-start gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <input
                          type="radio"
                          name="leadGenOccurrence"
                          value="end"
                          checked={leadGenOccurrence === 'end'}
                          onChange={() => setLeadGenOccurrence('end')}
                          className="w-3 h-3 text-green-600 border-gray-300 focus:ring-green-500 mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div className="text-xs font-medium text-gray-900">After delivering product guidance</div>
                          </div>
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
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Product Recommendations</h2>
                    {quizProfile.recommended_recommendation_feature === 'enabled' && <RecommendedBadge />}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Enable AI-powered product recommendations based on customer needs</p>
                </div>
                <ToggleSwitch 
                  enabled={recommendationFeature === 'enabled'} 
                  onChange={(enabled) => setRecommendationFeature(enabled ? 'enabled' : 'disabled')}
                />
              </div>


              {recommendationFeature === 'enabled' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <div className="text-green-600 mt-0.5">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-green-800">AI Recommendations Active</h3>
                      <p className="text-xs text-green-700 mt-0.5">Your product expert will analyze customer needs and recommend suitable products.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>


            {/* Call to Action Options */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Call to Action (CTA) Options</h2>
                    {quizProfile.recommended_cta_feature === 'enabled' && <RecommendedBadge />}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Add a call-to-action button to encourage customer engagement</p>
                </div>
                <ToggleSwitch 
                  enabled={ctaFeature === 'enabled'} 
                  onChange={(enabled) => setCtaFeature(enabled ? 'enabled' : 'disabled')}
                />
              </div>


              {ctaFeature === 'enabled' && quizProfile.all_cta_fields && quizProfile.all_cta_fields.length > 0 && (
                <div className="space-y-2">
                  {quizProfile.all_cta_fields.map(cta => {
                    const isSelected = selectedCtaFields.includes(cta);
                    const isRecommended = (quizProfile.recommended_cta_fields || []).includes(cta);
                    
                    return (
                      <label key={cta} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => setSelectedCtaFields(prev => prev.includes(cta) ? prev.filter(c=>c!==cta) : [...prev, cta])}
                          className="w-3 h-3 text-green-600 border-gray-300 rounded focus:ring-green-500"
                        />
                        <span className="text-xs font-medium text-gray-900 flex-1">{cta}</span>
                        {isRecommended && <RecommendedBadge />}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>


            {/* Message Configuration */}
            {(ctaFeature === 'enabled' || recommendationFeature === 'enabled') && (
              <div className="p-6 border-b border-gray-100">
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Message Configuration</h2>
                  <p className="text-xs text-gray-600 mt-1">Customize the messages shown to customers</p>
                </div>


                <div className="space-y-4">
                  {ctaFeature === 'enabled' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Message with Call-to-Action
                      </label>
                      <textarea
                        value={messageWithCta}
                        onChange={(e) => setMessageWithCta(e.target.value)}
                        rows={2}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none text-xs"
                        placeholder="Enter the message to display with call-to-action buttons"
                      />
                      <p className="text-xs text-gray-500 mt-1">This message will appear when presenting call-to-action options</p>
                    </div>
                  )}


                  {recommendationFeature === 'enabled' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Message with Product Recommendations
                      </label>
                      <textarea
                        value={messageWithRecommendation}
                        onChange={(e) => setMessageWithRecommendation(e.target.value)}
                        rows={2}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none text-xs"
                        placeholder="Enter the message to display with product recommendations"
                      />
                      <p className="text-xs text-gray-500 mt-1">This message will appear when showing recommended products</p>
                    </div>
                  )}
                </div>
              </div>
            )}


            {/* Customer Feedback Collection */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Customer Feedback Collection</h2>
                    {quizProfile.recommended_feedback_features === 'enabled' && <RecommendedBadge />}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Collect customer satisfaction feedback at the end of each engagement</p>
                </div>
                <ToggleSwitch 
                  enabled={feedbackFeature === 'enabled'} 
                  onChange={(enabled) => setFeedbackFeature(enabled ? 'enabled' : 'disabled')}
                />
              </div>


              {feedbackFeature === 'enabled' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <div className="text-blue-600 mt-0.5">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                        <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-blue-800">Feedback Collection Active</h3>
                      <p className="text-xs text-blue-700 mt-0.5">Customers will be asked to rate their experience with a 5-star rating system.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>


            {/* Configuration Summary */}
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Configuration Summary</h2>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-900 mb-2">Lead Generation</h3>
                  <div className="flex items-center gap-1 mb-1">
                    <div className={`w-2 h-2 rounded-full ${selectedLeadGenFields.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span className="text-xs text-gray-600">{selectedLeadGenFields.length > 0 ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  {selectedLeadGenFields.length > 0 && (
                    <div className="space-y-0.5">
                      <p className="text-xs text-gray-500">Fields: {selectedLeadGenFields.map(f => getFieldLabel(f)).join(', ')}</p>
                      <p className="text-xs text-gray-500">Timing: {leadGenOccurrence === 'start' ? 'Beginning' : 'After Guidance'}</p>
                    </div>
                  )}
                </div>


                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-900 mb-2">Product Recommendations</h3>
                  <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${recommendationFeature === 'enabled' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span className="text-xs text-gray-600">{recommendationFeature === 'enabled' ? 'Enabled' : 'Disabled'}</span>
                  </div>
                </div>


                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-900 mb-2">Call to Action</h3>
                  <div className="flex items-center gap-1 mb-1">
                    <div className={`w-2 h-2 rounded-full ${ctaFeature === 'enabled' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span className="text-xs text-gray-600">{ctaFeature === 'enabled' ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  {ctaFeature === 'enabled' && selectedCtaFields.length > 0 && (
                    <p className="text-xs text-gray-500">{selectedCtaFields.length} actions selected</p>
                  )}
                </div>


                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-900 mb-2">Customer Feedback</h3>
                  <div className="flex items-center gap-1 mb-1">
                    <div className={`w-2 h-2 rounded-full ${feedbackFeature === 'enabled' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span className="text-xs text-gray-600">{feedbackFeature === 'enabled' ? 'Enabled' : 'Disabled'}</span>
                  </div>
                  {feedbackFeature === 'enabled' && (
                    <p className="text-xs text-gray-500">5-star rating system</p>
                  )}
                </div>
              </div>
            </div>


            {/* Action Buttons */}
            <div className="flex justify-between p-6 bg-white">
              <button
                onClick={handleBack}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium text-sm"
              >
                Back
              </button>
              <button
                onClick={handleGenerateQuiz}
                disabled={loading}
                className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                  loading
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg transform hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    Launching...
                  </div>
                ) : (
                  'Launch Product Expert'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default QuizBuilder;
