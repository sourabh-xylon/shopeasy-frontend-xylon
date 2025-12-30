import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface BusinessProfile {
  business_type?: string
  company_name?: string
  website_url?: string
  industry?: string
  business_email?: string
  contact_phone?: string
  store_location?: string
  country?: string
}

interface TrafficAnalytics {
  monthly_visitors: string
}

interface BusinessGoals {
  primary_goals: string[]
}

interface PlatformConnection {
  platform_name: string
}

interface AIPersonality {
  personality: string
  bot_name: string
  greeting_message: string
  color_scheme: string
  logo_url: string
  nudge_message: string
  chatbot_position: string
  chatbot_icon: string
  fallback_message?: string
  chat_icon_url?: string
}

interface OnboardingState {
  currentStep: number
  totalSteps: number
  businessType: string | null
  businessName: string
  storeLocation: string
  trafficLevel: string | null
  businessGoals: string[]
  selectedPlatform: string | null
  isComplete: boolean
  business_profile?: BusinessProfile
  traffic_analytics?: TrafficAnalytics
  business_goals?: BusinessGoals
  platform_connection?: PlatformConnection
  ai_personality?: AIPersonality
  user_name?: string
  tenant_id?: string | null
  signup_email?: string
}

const initialState: OnboardingState = {
  currentStep: 1,
  totalSteps: 9,
  businessType: null,
  businessName: '',
  storeLocation: '',
  trafficLevel: null,
  businessGoals: [],
  selectedPlatform: null,
  isComplete: false,
  tenant_id: null,
}

const slice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setSignupEmail(state, action: PayloadAction<string>) {
      console.log('📧 Redux: Storing signup email:', action.payload);
      state.signup_email = action.payload;
      
      // Also store in localStorage as backup
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_signup_email', action.payload);
      }
    },
    
    saveBusinessProfile(state, action: PayloadAction<{
      business_profile: BusinessProfile;
      user_name: string;
    }>) {
      console.log('🚀 Redux: saveBusinessProfile called');
      console.log('📥 Payload:', JSON.stringify(action.payload, null, 2));
      
      const { business_profile, user_name } = action.payload;
      
      // Store in Redux
      state.business_profile = {
        ...state.business_profile,
        ...business_profile
      };
      
      state.user_name = user_name;
      
      // Use signup email if business email is missing
      if (!business_profile.business_email || business_profile.business_email.trim() === '') {
        const signupEmail = state.signup_email || 
                          (typeof window !== 'undefined' ? localStorage.getItem('shoptimism_signup_email') : null);
        
        if (signupEmail) {
          console.log('📧 Redux: Using signup email for business email:', signupEmail);
          state.business_profile.business_email = signupEmail;
        }
      }
      
      console.log('💾 Redux: Final business profile saved:', state.business_profile);
      console.log('👤 Redux: User name saved:', state.user_name);
      
      // Backup to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_business_profile', JSON.stringify(state.business_profile));
        localStorage.setItem('shoptimism_user_name', state.user_name || '');
      }
    },
    
    setTrafficAnalytics(state, action: PayloadAction<TrafficAnalytics>) {
      console.log('📊 Redux: Setting traffic analytics:', action.payload);
      state.traffic_analytics = action.payload;
      
      // Backup to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_traffic_analytics', JSON.stringify(action.payload));
      }
    },
    
    setBusinessGoalsData(state, action: PayloadAction<BusinessGoals>) {
      console.log('🎯 Redux: Setting business goals:', action.payload);
      state.business_goals = action.payload;
      
      // Backup to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_business_goals', JSON.stringify(action.payload));
      }
    },
    
    setPlatformConnection(state, action: PayloadAction<PlatformConnection>) {
      console.log('🔗 Redux: Setting platform connection:', action.payload);
      state.platform_connection = action.payload;
      
      // Backup to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_platform_connection', JSON.stringify(action.payload));
      }
    },
    
    setAIPersonality(state, action: PayloadAction<AIPersonality>) {
      console.log('🤖 Redux: Setting AI personality:', action.payload);
      state.ai_personality = {
        ...state.ai_personality,
        ...action.payload
      };
      
      // Backup to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_ai_personality', JSON.stringify(state.ai_personality));
      }
    },
    
    setCurrentStep(state, action: PayloadAction<number>) {
      console.log('📍 Redux: Setting current step:', action.payload);
      state.currentStep = action.payload;
    },
    
    setTenantId(state, action: PayloadAction<string>) {
      console.log('🏢 Redux: Setting tenant ID:', action.payload);
      state.tenant_id = action.payload;
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('shoptimism_tenant_id', action.payload);
      }
    },
    
    // Initialize from localStorage on app start
    initializeFromStorage(state) {
      if (typeof window !== 'undefined') {
        console.log('🔄 Redux: Initializing from localStorage...');
        
        const storedProfile = localStorage.getItem('shoptimism_business_profile');
        const storedUserName = localStorage.getItem('shoptimism_user_name');
        const storedSignupEmail = localStorage.getItem('shoptimism_signup_email');
        const storedTraffic = localStorage.getItem('shoptimism_traffic_analytics');
        const storedGoals = localStorage.getItem('shoptimism_business_goals');
        const storedPlatform = localStorage.getItem('shoptimism_platform_connection');
        const storedAI = localStorage.getItem('shoptimism_ai_personality');
        const storedTenantId = localStorage.getItem('shoptimism_tenant_id');
        
        if (storedProfile) {
          try {
            state.business_profile = JSON.parse(storedProfile);
            console.log('✅ Restored business profile from localStorage');
          } catch (e) {
            console.error('❌ Failed to parse stored business profile');
          }
        }
        
        if (storedUserName) {
          state.user_name = storedUserName;
          console.log('✅ Restored user name from localStorage');
        }
        
        if (storedSignupEmail) {
          state.signup_email = storedSignupEmail;
          console.log('✅ Restored signup email from localStorage');
        }
        
        if (storedTraffic) {
          try {
            state.traffic_analytics = JSON.parse(storedTraffic);
            console.log('✅ Restored traffic analytics from localStorage');
          } catch (e) {
            console.error('❌ Failed to parse stored traffic analytics');
          }
        }
        
        if (storedGoals) {
          try {
            state.business_goals = JSON.parse(storedGoals);
            console.log('✅ Restored business goals from localStorage');
          } catch (e) {
            console.error('❌ Failed to parse stored business goals');
          }
        }
        
        if (storedPlatform) {
          try {
            state.platform_connection = JSON.parse(storedPlatform);
            console.log('✅ Restored platform connection from localStorage');
          } catch (e) {
            console.error('❌ Failed to parse stored platform connection');
          }
        }
        
        if (storedAI) {
          try {
            state.ai_personality = JSON.parse(storedAI);
            console.log('✅ Restored AI personality from localStorage');
          } catch (e) {
            console.error('❌ Failed to parse stored AI personality');
          }
        }
        
        if (storedTenantId) {
          state.tenant_id = storedTenantId;
          console.log('✅ Restored tenant ID from localStorage');
        }
      }
    },
    
    debugLogState(state) {
      console.log('🔍 COMPLETE REDUX STATE:');
      console.log('  Business Profile:', state.business_profile);
      console.log('  User Name:', state.user_name);
      console.log('  Signup Email:', state.signup_email);
      console.log('  Current Step:', state.currentStep);
      console.log('  Traffic Analytics:', state.traffic_analytics);
      console.log('  Business Goals:', state.business_goals);
      console.log('  Platform Connection:', state.platform_connection);
      console.log('  AI Personality:', state.ai_personality);
      console.log('  Tenant ID:', state.tenant_id);
    },
    
    nextStep(state) {
      if (state.currentStep < state.totalSteps) {
        state.currentStep += 1;
        console.log('➡️ Redux: Moving to step:', state.currentStep);
      }
    },
    
    prevStep(state) {
      if (state.currentStep > 1) {
        state.currentStep -= 1;
        console.log('⬅️ Redux: Moving to step:', state.currentStep);
      }
    },
    
    resetOnboarding(state) {
      console.log('🔄 Redux: RESETTING ONBOARDING STATE');
      
      // Clear localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('shoptimism_business_profile');
        localStorage.removeItem('shoptimism_user_name');
        localStorage.removeItem('shoptimism_signup_email');
        localStorage.removeItem('shoptimism_traffic_analytics');
        localStorage.removeItem('shoptimism_business_goals');
        localStorage.removeItem('shoptimism_platform_connection');
        localStorage.removeItem('shoptimism_ai_personality');
        localStorage.removeItem('shoptimism_tenant_id');
      }
      
      return { ...initialState };
    },
    
    // Other reducers remain the same...
    updateBusinessType(state, action: PayloadAction<string>) {
      state.businessType = action.payload;
    },
    updateBusinessName(state, action: PayloadAction<string>) {
      state.businessName = action.payload;
    },
    updateStoreLocation(state, action: PayloadAction<string>) {
      state.storeLocation = action.payload;
    },
    updateTrafficLevel(state, action: PayloadAction<string>) {
      state.trafficLevel = action.payload;
    },
    updateBusinessGoals(state, action: PayloadAction<string[]>) {
      state.businessGoals = action.payload;
    },
    updateSelectedPlatform(state, action: PayloadAction<string>) {
      state.selectedPlatform = action.payload;
    },
    updateChatbotPosition(state, action: PayloadAction<string>) {
      if (state.ai_personality) {
        state.ai_personality.chatbot_position = action.payload;
      }
    },
    updateChatbotIcon(state, action: PayloadAction<string>) {
      if (state.ai_personality) {
        state.ai_personality.chatbot_icon = action.payload;
      }
    },
    updateNudgeMessage(state, action: PayloadAction<string>) {
      if (state.ai_personality) {
        state.ai_personality.nudge_message = action.payload;
      }
    },
    updateFallbackMessage(state, action: PayloadAction<string>) {
      if (state.ai_personality) {
        state.ai_personality.fallback_message = action.payload;
      }
    },
    updateChatIconUrl(state, action: PayloadAction<string>) {
      if (state.ai_personality) {
        state.ai_personality.chat_icon_url = action.payload;
      }
    }
  }
})

export const { 
  setSignupEmail,
  saveBusinessProfile, 
  setTrafficAnalytics,
  setBusinessGoalsData,
  setPlatformConnection,
  setAIPersonality,
  setCurrentStep,
  setTenantId,
  initializeFromStorage,
  debugLogState,
  nextStep,
  prevStep,
  resetOnboarding,
  updateBusinessType,
  updateBusinessName,
  updateStoreLocation,
  updateTrafficLevel,
  updateBusinessGoals,
  updateSelectedPlatform,
  updateChatbotPosition,
  updateChatbotIcon,
  updateNudgeMessage,
  updateFallbackMessage,
  updateChatIconUrl 
} = slice.actions

export default slice.reducer
