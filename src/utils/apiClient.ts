import { API_CONFIG, API_ENDPOINTS, HTTP_METHODS, STATUS_CODES, ERROR_MESSAGES } from './apiConstants';
import { BrandInfoService } from './brandInfoService';
import type { ApiResponse, ApiError, RequestOptions, BrandInfo } from './types';

/**
 * API Client utility for handling HTTP requests
 */
class ApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  /**
   * Generic request method with error handling and timeout
   */
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    // Support absolute URLs (e.g., Prod-only endpoints) by not prefixing base URL
    const isAbsolute = /^https?:\/\//i.test(endpoint);
    const url = isAbsolute ? endpoint : `${this.baseUrl}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const requestOptions: RequestInit = {
        method: options.method || HTTP_METHODS.GET,
        headers: {
          'Accept': 'application/json',
          ...options.headers,
        },
        body: options.body,
        signal: options.signal || controller.signal,
      };

      // Inject Authorization header if access_token is present in sessionStorage
      try {
        if (typeof window !== 'undefined') {
          const token = sessionStorage.getItem('access_token');
          if (token) {
            (requestOptions.headers as Record<string, string>) = {
              ...(requestOptions.headers as Record<string, string>),
              Authorization: `Bearer ${token}`,
            };
          }
        }
      } catch {}

      // Don't set Content-Type for FormData, let browser set it with boundary
      if (options.body && !(options.body instanceof FormData)) {
        requestOptions.headers = {
          ...requestOptions.headers,
          'Content-Type': 'application/json',
        };
      }

      const response = await fetch(url, requestOptions);
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      // Try to parse JSON; if not JSON, return text (useful for endpoints returning base64 string)
      const contentType = response.headers.get('content-type') || '';
      let data: any;
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
      
      return {
        success: true,
        data,
        statusCode: response.status,
      };
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      let message: string = ERROR_MESSAGES.GENERIC_ERROR;
      
      if (error.name === 'AbortError') {
        message = ERROR_MESSAGES.TIMEOUT_ERROR;
      } else if (error.message?.includes('fetch')) {
        message = ERROR_MESSAGES.NETWORK_ERROR;
      } else if (error.message) {
        message = error.message;
      }

      return {
        success: false,
        error: message,
        statusCode: error.status || 500,
      };
    }
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: HTTP_METHODS.GET,
      headers,
    });
  }

  /**
   * POST request
   */
  async post<T>(
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    
    return this.request<T>(endpoint, {
      method: HTTP_METHODS.POST,
      headers,
      body,
    });
  }

  /**
   * PUT request
   */
  async put<T>(
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    
    return this.request<T>(endpoint, {
      method: HTTP_METHODS.PUT,
      headers,
      body,
    });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: HTTP_METHODS.DELETE,
      headers,
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Utility function to get tenant_id from localStorage
export const getTenantIdFromStorage = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('shoptimism_tenant_id') || null;
  }
  return null;
};

// Specific API service methods
export const apiService = {
  // Brand Info APIs
  async updateBrandInfo(onboardingState: any) {
    // Collect and map all onboarding data to the complete brand info payload
    const brandData = BrandInfoService.collectBrandData({ onboarding: onboardingState });
    
    // Validate the brand info
    const validation = BrandInfoService.validateBrandInfo(brandData);
    if (!validation.isValid) {
      console.warn('Brand info validation failed. Missing fields:', validation.missingFields);
      // Continue anyway but log the warning
    }
    
    console.log('Sending complete brand info payload:', brandData);
    return apiClient.post(API_ENDPOINTS.ONBOARD.UPDATE_BRAND_INFO, brandData);
  },

  async getBrandInfo() {
    return apiClient.get(API_ENDPOINTS.ONBOARD.GET_BRAND_INFO);
  },

  // Catalog Upload APIs
  async uploadProductCatalog(formData: FormData, tenantId: string) {
    // Add tenant_id as query parameter
    const endpoint = `${API_ENDPOINTS.ONBOARD.UPLOAD_PRODUCT_CATALOG}?tenant_id=${encodeURIComponent(tenantId)}`;
    return apiClient.post(endpoint, formData);
  },

  // Knowledge Base APIs
  async uploadKnowledgeBase(formData: FormData, tenantId: string) {
    // Add tenant_id as query parameter
    const endpoint = `${API_ENDPOINTS.KNOWLEDGE.UPLOAD_DOCUMENTS}?tenant_id=${encodeURIComponent(tenantId)}`;
    return apiClient.post(endpoint, formData);
  },

  // Logo Upload/Fetch APIs (Prod only)
  async uploadLogo(formData: FormData, tenantId: string) {
    const endpoint = `${API_ENDPOINTS.LOGO.UPLOAD}/${encodeURIComponent(tenantId)}`;
    return apiClient.post(endpoint, formData);
  },

  async getLogo(tenantId: string) {
    const endpoint = `${API_ENDPOINTS.LOGO.GET}/${encodeURIComponent(tenantId)}`;
    return apiClient.get(endpoint);
  },

  // Quiz APIs
  async getQuizProfile(tenantId: string) {
  // Get quiz profile using POST method with tenant_id as query parameter (dynamic, fallback to test ID if empty)
  const effectiveTenantId = tenantId || 'a89753c8-1516-46f2-94df-00d1801a0e40';
  const endpoint = `${API_ENDPOINTS.QUIZ.FIND_PROFILE}?tenant_id=${encodeURIComponent(effectiveTenantId)}`;
  return apiClient.post(endpoint, {});
  },

  async submitQuizProfile(quizProfileData: any, tenantId: string) {
    // Submit quiz profile with tenant_id in the request body
    const payload = {
      ...quizProfileData,
      tenant_id: tenantId
    };
    return apiClient.post(API_ENDPOINTS.QUIZ.SUBMIT_PROFILE, payload);
  },

  async prepareQuiz(tenantId: string) {
    // Prepare quiz for user preview
    const endpoint = `${API_ENDPOINTS.QUIZ.PREPARE_QUIZ}?tenant_id=${encodeURIComponent(tenantId)}`;
    return apiClient.post(endpoint, {});
  },

  async generateQuiz(quizData: any, tenantId: string) {
    // Add tenant_id to the request body
    const payload = {
      ...quizData,
      tenant_id: tenantId
    };
    return apiClient.post(API_ENDPOINTS.QUIZ.CREATE, payload);
  },

  async getQuiz(quizId: string) {
    return apiClient.get(`${API_ENDPOINTS.QUIZ.GET_QUIZ}/${quizId}`);
  },

  // Platform Integration APIs
  async connectPlatform(platformData: any) {
    return apiClient.post(API_ENDPOINTS.PLATFORM.CONNECT, platformData);
  },

  // Analytics Dashboard API (Prod absolute URL)
  async getDashboardAnalytics(params: { tenant_id: string; start_date: string; end_date: string; breakdown: 'daily' | 'weekly' | 'monthly' }) {
    const { tenant_id, start_date, end_date, breakdown } = params;
    const query = new URLSearchParams({ tenant_id, start_date, end_date, breakdown }).toString();
    const endpoint = `${API_ENDPOINTS.ANALYTICS.DASHBOARD}?${query}`;
    return apiClient.get(endpoint);
  },
};
