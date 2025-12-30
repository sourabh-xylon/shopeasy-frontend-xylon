import { useState, useCallback } from 'react';
import { apiService } from '../utils/apiClient';
import type { ApiResponse } from '../utils/types';

/**
 * Generic hook for API calls with loading and error states
 */
export function useApiCall<T = any>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);

  const execute = useCallback(async (apiCall: () => Promise<ApiResponse<T>>) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      
      if (response.success && response.data) {
        setData(response.data);
        return response.data;
      } else {
        const errorMessage = response.error || 'An error occurred';
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'An unexpected error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    loading,
    error,
    data,
    execute,
    reset,
  };
}

/**
 * Hook for brand info operations
 */
export function useBrandInfo() {
  const { loading, error, execute, reset } = useApiCall();

  const updateBrandInfo = useCallback(async (onboardingState: any) => {
    return execute(() => apiService.updateBrandInfo(onboardingState));
  }, [execute]);

  const getBrandInfo = useCallback(async () => {
    return execute(() => apiService.getBrandInfo());
  }, [execute]);

  return {
    loading,
    error,
    updateBrandInfo,
    getBrandInfo,
    reset,
  };
}

/**
 * Hook for file upload operations
 */
export function useFileUpload() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const { loading, error, execute, reset } = useApiCall();

  const uploadProductCatalog = useCallback(async (fileOrFormData: File | FormData, tenantId: string) => {
    setUploadProgress(0);
    
    let formData: FormData;
    
    if (fileOrFormData instanceof FormData) {
      // If FormData is passed, use it as-is (already contains tenant_id)
      formData = fileOrFormData;
    } else {
      // If File is passed, create FormData and add tenant_id
      formData = new FormData();
      formData.append('file', fileOrFormData);
      formData.append('tenant_id', tenantId);
      formData.append('type', 'product-catalog');
    }
    
    return execute(() => apiService.uploadProductCatalog(formData, tenantId));
  }, [execute]);

  const uploadKnowledgeBase = useCallback(async (files: File[], tenantId: string) => {
    setUploadProgress(0);
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`file_${index}`, file);
    });
    formData.append('tenant_id', tenantId);
    formData.append('type', 'knowledge-base');
    
    return execute(() => apiService.uploadKnowledgeBase(formData, tenantId));
  }, [execute]);

  const resetUpload = useCallback(() => {
    setUploadProgress(0);
    reset();
  }, [reset]);

  return {
    loading,
    error,
    uploadProgress,
    uploadProductCatalog,
    uploadKnowledgeBase,
    reset: resetUpload,
  };
}

/**
 * Hook for quiz operations
 */
export function useQuiz() {
  const { loading, error, execute, reset } = useApiCall();

  const getQuizProfile = useCallback(async (tenantId: string) => {
    return execute(() => apiService.getQuizProfile(tenantId));
  }, [execute]);

  const submitQuizProfile = useCallback(async (quizProfileData: any, tenantId: string) => {
    return execute(() => apiService.submitQuizProfile(quizProfileData, tenantId));
  }, [execute]);

  const prepareQuiz = useCallback(async (tenantId: string) => {
    return execute(() => apiService.prepareQuiz(tenantId));
  }, [execute]);

  const generateQuiz = useCallback(async (quizData: any, tenantId: string) => {
    return execute(() => apiService.generateQuiz(quizData, tenantId));
  }, [execute]);

  const getQuiz = useCallback(async (quizId: string) => {
    return execute(() => apiService.getQuiz(quizId));
  }, [execute]);

  return {
    loading,
    error,
    getQuizProfile,
    submitQuizProfile,
    prepareQuiz,
    generateQuiz,
    getQuiz,
    reset,
  };
}

/**
 * Hook for platform integration
 */
export function usePlatformIntegration() {
  const { loading, error, execute, reset } = useApiCall();

  const connectPlatform = useCallback(async (platformData: any) => {
    return execute(() => apiService.connectPlatform(platformData));
  }, [execute]);

  return {
    loading,
    error,
    connectPlatform,
    reset,
  };
}

/**
 * Hook for logo upload/fetch
 */
export function useLogo() {
  const { loading, error, execute, reset, data } = useApiCall();

  const uploadLogo = useCallback(async (file: File, tenantId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('tenant_id', tenantId);
    return execute(() => apiService.uploadLogo(formData, tenantId));
  }, [execute]);

  const getLogo = useCallback(async (tenantId: string) => {
    return execute(() => apiService.getLogo(tenantId));
  }, [execute]);

  return {
    loading,
    error,
    data,
    uploadLogo,
    getLogo,
    reset,
  };
}

/**
 * Hook for analytics dashboard
 */
export function useAnalytics() {
  const { loading, error, execute, reset, data } = useApiCall<any>();

  const getDashboard = useCallback(async (
    tenantId: string,
    startDate: string,
    endDate: string,
    breakdown: 'daily' | 'weekly' | 'monthly'
  ) => {
    return execute(() => apiService.getDashboardAnalytics({
      tenant_id: tenantId,
      start_date: startDate,
      end_date: endDate,
      breakdown,
    }));
  }, [execute]);

  return {
    loading,
    error,
    data,
    getDashboard,
    reset,
  };
}
