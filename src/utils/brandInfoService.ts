import type { BrandInfo } from './types';
import type { RootState } from '../store';

// Helper function to get color code from scheme
function getColorCode(scheme: string): string {
  const colorMap: Record<string, string> = {
    'professional-blue': '#4285F4',
    'fresh-green': '#34A853',
    'creative-purple': '#9C27B0',
    'energetic-orange': '#FF9800',
    'playful-pink': '#E91E63',
    'elegant-gray': '#607D8B'
  };
  return colorMap[scheme] || '#4285F4';
}

/**
 * Service for collecting and mapping onboarding data to brand info format
 */
export class BrandInfoService {
  // Normalize country to lowercase full name (e.g., 'IN' -> 'india')
  private static normalizeCountry(input?: string): string {
    if (!input) return 'india';
    const raw = String(input).trim();
    // If looks like a 2-letter code, map to name
    const code = raw.toUpperCase();
    const map: Record<string, string> = {
      IN: 'india',
      US: 'united states of america',
      GB: 'united kingdom',
      CN: 'china',
      JP: 'japan',
      DE: 'germany',
      FR: 'france',
      IT: 'italy',
      ES: 'spain',
      AU: 'australia',
    };
    if (map[code]) return map[code];
    // Otherwise, assume it's a full name and lowercase it
    return raw.toLowerCase();
  }
  
  /**
   * Collect brand info data from onboarding state
   */
  static collectBrandData(state: RootState): Partial<BrandInfo> {
    const onboardingData = state.onboarding;
    
    console.log('=== COLLECTING BRAND DATA ===');
    console.log('Raw onboarding data:', onboardingData);
    console.log('Business Profile:', onboardingData.business_profile);
    console.log('Traffic Analytics:', onboardingData.traffic_analytics);
    console.log('Business Goals:', onboardingData.business_goals);
    console.log('Platform Connection:', onboardingData.platform_connection);
    console.log('AI Personality:', onboardingData.ai_personality);
    console.log('User Name:', onboardingData.user_name);
    console.log('================================');

    // Map collected data to API format
    const brandInfo: Partial<BrandInfo> = {
      name: onboardingData.user_name || onboardingData.business_profile?.company_name || '',
      brand_name: onboardingData.business_profile?.company_name || '',
      website: onboardingData.business_profile?.website_url || '',
      business_email: onboardingData.business_profile?.business_email || '',
      contact_no: onboardingData.business_profile?.contact_phone || '',
      
      // Industry comes from business profile selection (Step 1 - business type)
      industry: onboardingData.business_profile?.business_type || onboardingData.businessType || '',
      
      store_location: onboardingData.business_profile?.store_location || onboardingData.storeLocation || '',
      
      // Goals from business goals section data (Step 3)
      goals: onboardingData.business_goals ? {
        primary_goals: onboardingData.business_goals.primary_goals || onboardingData.businessGoals || []
      } : {
        primary_goals: onboardingData.businessGoals || []
      },
      
      // Traffic volume from traffic analysis value (Step 2)
      approximate_traffic_volume: onboardingData.traffic_analytics?.monthly_visitors || onboardingData.trafficLevel || '0',
      
      // Platform from product integration selection (Step 4)
      catalog_platform: onboardingData.platform_connection?.platform_name || onboardingData.selectedPlatform || '',
      
      // AI personality settings
      tone: onboardingData.ai_personality?.personality || 'friendly',
      bot_name: onboardingData.ai_personality?.bot_name || 'Zoe',
      greeting_message: onboardingData.ai_personality?.greeting_message || 'Hello! I\'m here to help you find the perfect products. How can I assist you today?',
      
  // Country from business profile normalized to lowercase full value
  country: BrandInfoService.normalizeCountry(onboardingData.business_profile?.country),
      
      // Brand styling
      colour_code: onboardingData.ai_personality?.color_scheme ? getColorCode(onboardingData.ai_personality.color_scheme) : '#10b981',
    };

    // Log the final mapped data
    console.log('=== FINAL MAPPED BRAND INFO ===');
    console.log('Mapped brand info:', brandInfo);
    console.log('Industry field value:', brandInfo.industry);
    console.log('=====================================');

    return brandInfo;
  }

  /**
   * Validate required fields before submission
   */
  static validateBrandInfo(brandInfo: Partial<BrandInfo>): { isValid: boolean; missingFields: string[] } {
    const requiredFields: (keyof BrandInfo)[] = [
      'name',
      'brand_name',
      'industry',
      'approximate_traffic_volume',
      'bot_name',
      'greeting_message',
      'tone',
      'country'
    ];

    const missingFields: string[] = [];

    for (const field of requiredFields) {
      if (!brandInfo[field] || brandInfo[field] === '') {
        missingFields.push(field);
      }
    }

    return {
      isValid: missingFields.length === 0,
      missingFields
    };
  }
}
