// API Configuration Constants
export const API_CONFIG = {
  BASE_URL: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP_REQUEST_OTP: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/auth/signup/request-otp',
    SIGNUP_VERIFY_OTP: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/auth/signup/verify-otp',
    LOGIN_REQUEST_OTP: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/auth/login/request-otp',
    LOGIN_VERIFY_OTP: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/auth/login/verify-otp',
  },
  // Onboarding Endpoints
  ONBOARD: {
    UPLOAD_BRAND_INFO: '/onboard/upload_brand_info',
    GET_BRAND_INFO: '/onboard/brand_info',
    UPDATE_BRAND_INFO: '/onboard/upload_brand_info',
    UPLOAD_PRODUCT_CATALOG: '/onboard/upload_product_catalog',
  },
  
  // Platform Integration Endpoints
  PLATFORM: {
    CONNECT: '/platform/connect',
    DISCONNECT: '/platform/disconnect',
    SYNC: '/platform/sync',
  },
  
  // Product Catalog Endpoints
  CATALOG: {
    UPLOAD: '/catalog/upload',
    GET_PRODUCTS: '/catalog/products',
    UPDATE_PRODUCT: '/catalog/product',
    DELETE_PRODUCT: '/catalog/product',
  },
  
  // Knowledge Base Endpoints
  KNOWLEDGE: {
    UPLOAD_DOCUMENTS: '/knowledge/upload',
    GET_DOCUMENTS: '/knowledge/documents',
    DELETE_DOCUMENT: '/knowledge/document',
  },
  
  // Quiz Builder Endpoints
  QUIZ: {
    CREATE: '/quiz/create',
    UPDATE: '/quiz/update',
    GET_QUIZ: '/quiz/get',
    DELETE_QUIZ: '/quiz/delete',
    FIND_PROFILE: '/quiz/find_your_ideal_quiz_profile',
    SUBMIT_PROFILE: '/quiz/submit_the_selected_quiz_profile',
    PREPARE_QUIZ: '/quiz/prepare_quiz',
    PREPARE_LEVEL_ONE: '/quiz/prepare_level_one',
    GET_LEVEL_ONE: '/quiz/get_level_one',
    PREPARE_LEVEL_TWO: '/quiz/prepare_level_two',
    GET_LEVEL_TWO: '/quiz/get_quiz',
  },
  
  // Logo Upload/Fetch (Prod absolute URLs)
  LOGO: {
    UPLOAD: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/upload-logo',
    GET: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/get-logo',
  },
  
  // Analytics Endpoints
  ANALYTICS: {
    TRAFFIC: '/analytics/traffic',
    PERFORMANCE: '/analytics/performance',
    INSIGHTS: '/analytics/insights',
    // Dashboard analytics (Prod absolute URL)
    DASHBOARD: 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/analytics/dashboard',
  },
} as const;

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH',
} as const;

// Response Status Codes
export const STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Content Types
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  GENERIC_ERROR: 'An unexpected error occurred. Please try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UPLOAD_ERROR: 'File upload failed. Please try again.',
  API_ERROR: 'API request failed. Please try again later.',
} as const;
