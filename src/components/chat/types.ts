// Chat message types and interfaces

export interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  timestamp: Date;
  content: ChatContent;
  isLoading?: boolean;
}

// Utility function
export const generateChatId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export interface ChatContent {
  type: 'text' | 'quiz' | 'product' | 'form' | 'mixed';
  data: TextContent | QuizContent | ProductContent | FormContent | MixedContent;
}

export interface TextContent {
  text: string;
}

export interface QuizContent {
  question: string;
  options: QuizOption[];
  questionId: string;
  allowMultiple?: boolean;
}

export interface QuizOption {
  id: string;
  text: string;
  value: string;
}

export interface ProductContent {
  products: Product[];
  // Optional layout hints for rendering
  layout?: 'list' | 'grid';
  columns?: number; // used when layout is grid (e.g., 3 for 3 columns)
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  rating?: number;
  reviews?: number;
  availability: 'in-stock' | 'out-of-stock' | 'limited';
  url?: string;
  features?: string[];
}

export interface FormContent {
  title: string;
  description?: string;
  fields: FormField[];
  formId: string;
}

export interface FormField {
  id: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'textarea' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: { value: string; label: string }[];
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
}

export interface MixedContent {
  components: (TextContent | QuizContent | ProductContent | FormContent)[];
}

// User responses
export interface UserResponse {
  messageId: string;
  type: 'text' | 'quiz' | 'form';
  data: TextResponse | QuizResponse | FormResponse;
}

export interface TextResponse {
  text: string;
}

export interface QuizResponse {
  questionId: string;
  selectedOptions: string[];
}

export interface FormResponse {
  formId: string;
  fields: { [fieldId: string]: string };
}

// API Response interface for chat
export interface ChatApiResponse {
  message: string;
  components?: {
    quiz?: QuizContent;
    products?: ProductContent;
    form?: FormContent;
  };
}

// Chat state
export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}
