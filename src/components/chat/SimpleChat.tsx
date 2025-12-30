import React, { useEffect, useRef, useState } from 'react';
import { useTenantId } from '../../hooks/useTenantId';
import ChatInput from './ChatInput';
import MessageBubble from './MessageBubble';
import ChatHeader from './components/ChatHeader';
import SupportBanner from './components/SupportBanner';
import { createSessionSimple, botQuery } from '../../utils/quizApi';
import { v4 as uuidv4 } from 'uuid';


interface SimpleChatMessage {
  id: string;
  role: 'user' | 'ai' | 'system';
  text: string;
  isLoading?: boolean;
  products?: any[];
}


interface QuizQuestion {
  question_id?: string;
  text?: string;
  options?: string[];
  reason?: string;
  step_no?: string | number;
  category?: string;
}


interface BrandingInfo {
  bot_name: string;
  colour_code: string;
  ai_personality: string;
  greeting_message: string;
  chatbot_position_on_screen: string;
  nudge_message: string;
  logo_url?: string;
}


const STORAGE_KEY = 'simulate_chat_state';
const API_BASE_URL = 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws';


const SimpleChat: React.FC = () => {
  const tenantId = useTenantId();
  
  const [sessionId, setSessionId] = useState<string | null>(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).sessionId : null;
  });
  
  const [messages, setMessages] = useState<SimpleChatMessage[]>(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).messages : [];
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [quizOptions, setQuizOptions] = useState<{ label: string; value: number }[] | undefined>(undefined);
  const [ctaActions, setCtaActions] = useState<string[] | undefined>(undefined);
  const [feedbackOptions, setFeedbackOptions] = useState<string[] | undefined>(undefined);
  const [currentQuestionNo, setCurrentQuestionNo] = useState<number | null>(null);
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [currentQuestionNumeric, setCurrentQuestionNumeric] = useState<number | null>(null);
  
  const [brandingInfo, setBrandingInfo] = useState<BrandingInfo | null>(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).brandingInfo : null;
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (sessionId) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        sessionId,
        messages,
        brandingInfo
      }));
    }
  }, [sessionId, messages, brandingInfo]);


  const fetchLogoUrl = async (tid: string): Promise<string | undefined> => {
    try {
      const response = await fetch(`${API_BASE_URL}/get-logo/${tid}`);
      if (response.ok) {
        const data = await response.json();
        return data.logo_url;
      }
    } catch (error) {
      console.error('Failed to fetch logo:', error);
    }
    return undefined;
  };


  const fetchBrandingInfo = async (tid: string) => {
    try {
      const [brandingResponse, logoUrl] = await Promise.all([
        fetch(`${API_BASE_URL}/branding/get_product_expert_branding/${tid}`),
        fetchLogoUrl(tid)
      ]);


      if (brandingResponse.ok) {
        const data = await brandingResponse.json();
        const brandingWithLogo = { ...data, logo_url: logoUrl };
        setBrandingInfo(brandingWithLogo);
        return brandingWithLogo;
      }
    } catch (error) {
      console.error('Failed to fetch branding info:', error);
    }
    return null;
  };


  useEffect(() => { 
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages]);


  const resetSession = async () => {
    sessionStorage.removeItem(STORAGE_KEY);
    
    setIsLoading(true);
    setMessages([]);
    setQuizOptions(undefined);
    setCtaActions(undefined);
    setFeedbackOptions(undefined);
    setCurrentQuestionNo(null);
    setCurrentQuestionId(null);
    setCurrentQuestionNumeric(null);
    
    try {
      if (!tenantId) {
        console.error('No tenant ID available');
        return;
      }
      const branding = brandingInfo || await fetchBrandingInfo(tenantId);
      if (!branding) {
        console.error('No branding info available');
        return;
      }
      const data = await createSessionSimple(tenantId);
      const sid = data.session_id || data.sessionId || data.id;
      if (sid) setSessionId(sid);
      const greetingText = branding.greeting_message;
      setMessages([{ id: 'welcome', role: 'ai', text: greetingText }]);
    } catch (e) {
      console.error('Failed to create new session', e);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return;
    
    const init = async () => {
      try {
        if (!tenantId) return;
        const branding = await fetchBrandingInfo(tenantId);
        if (!branding) return;
        const data = await createSessionSimple(tenantId);
        const sid = data.session_id || data.sessionId || data.id;
        if (sid) setSessionId(sid);
        const greetingText = branding.greeting_message;
        setMessages([{ id: 'welcome', role: 'ai', text: greetingText }]);
      } catch (e) {
        console.error('Failed to create session', e);
      }
    };
    init();
  }, [tenantId]);


  // ✨ NEW: Update branding WITHOUT clearing messages
  useEffect(() => {
    const checkConfigChanges = async () => {
      if (!tenantId) return;
      
      try {
        const latestBranding = await fetchBrandingInfo(tenantId);
        if (!latestBranding) return;
        
        const saved = sessionStorage.getItem(STORAGE_KEY);
        const storedBranding = saved ? JSON.parse(saved).brandingInfo : null;
        
        // If branding changed, UPDATE branding but KEEP messages and session
        if (storedBranding && hasConfigChanged(storedBranding, latestBranding)) {
          console.log('Configuration changed - updating branding only');
          setBrandingInfo(latestBranding);
          
          // Update sessionStorage with new branding but keep messages
          if (sessionId) {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
              sessionId,
              messages,
              brandingInfo: latestBranding
            }));
          }
        }
      } catch (error) {
        console.error('Failed to check config changes:', error);
      }
    };
    
    checkConfigChanges();
  }, [tenantId]);


  const handleBotQuizResponse = (payload: any) => {
    const raw = Array.isArray(payload?.message) ? payload.message[0] : (Array.isArray(payload) ? payload[0] : payload?.message || payload);
    const q: QuizQuestion | undefined = raw as QuizQuestion;
    if (!q) return;
    const questionText = q.text || 'Question';
    const opts = Array.isArray(q.options) ? q.options : [];
    setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: questionText, isLoading: false } : m));
    setQuizOptions(opts.map((o, idx) => ({ label: o, value: idx + 1 })));
    const step = typeof q.step_no === 'string' ? parseInt(q.step_no, 10) : (typeof q.step_no === 'number' ? q.step_no : null);
    if (step) setCurrentQuestionNo(step);
    
    if (q.question_id) {
      setCurrentQuestionId(q.question_id);
      const match = q.question_id.match(/_(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!Number.isNaN(n)) setCurrentQuestionNumeric(n);
      }
    }
  };


  const handleBotChatResponse = (payload: any) => {
    if ((payload?.message && payload.message.recommendations) || Array.isArray(payload?.recommendations)) {
      handleRecommendationsResponse(payload);
      return;
    }
    if (payload?.action === 'cta' || (payload?.message && Array.isArray(payload?.message?.cta_fields))) {
      handleBotCtaResponse(payload);
      return;
    }
    if (payload?.action === 'feedback' || (payload?.message && Array.isArray(payload?.message?.feedback_options))) {
      handleBotFeedbackResponse(payload);
      return;
    }
    const raw = payload?.response ?? payload?.message ?? payload?.text ?? (typeof payload === 'string' ? payload : '');
    const text = typeof raw === 'string' ? raw : '';
    if (!text) return;
    setMessages(prev => prev.map(m => m.isLoading ? { ...m, text, isLoading: false } : m));
  };


  const mapRecommendations = (recs: any[]): any[] => {
    return recs.map((it: any, idx: number) => {
      const getPriceField = (): string | undefined => {
        for (const [key, value] of Object.entries(it)) {
          if ((typeof value === 'string' || typeof value === 'number') && 
              /price|cost|amount|mrp|value/i.test(key)) {
            return String(value);
          }
        }
        return undefined;
      };


      const getRatingField = (): number | undefined => {
        for (const [key, value] of Object.entries(it)) {
          if (/rating|score|stars/i.test(key)) {
            const num = typeof value === 'string' ? parseFloat(value) : Number(value);
            if (!isNaN(num) && num >= 0 && num <= 5) return num;
          }
        }
        return undefined;
      };


      const getTitleField = (): string => {
        for (const [key, value] of Object.entries(it)) {
          if (typeof value === 'string' && /name|title|product/i.test(key.toLowerCase())) {
            return String(value);
          }
        }
        return 'Product';
      };


      const getDescriptionField = (): string => {
        if (it.reasoning?.Why || it.reasoning?.why) {
          return it.reasoning.Why || it.reasoning.why;
        }
        for (const [key, value] of Object.entries(it)) {
          if (typeof value === 'string' && /description|details/i.test(key.toLowerCase())) {
            return String(value);
          }
        }
        return 'No description available';
      };


      const getImageField = (): string | undefined => {
        for (const [key, value] of Object.entries(it)) {
          if (typeof value === 'string' && (value.startsWith('http') || value.startsWith('www.')) && 
              /image|img|photo|picture/i.test(key.toLowerCase())) {
            return value.startsWith('www.') ? `https://${value}` : value;
          }
        }
        return brandingInfo?.logo_url;
      };


      const getUrlField = (): string | undefined => {
        for (const [key, value] of Object.entries(it)) {
          if (typeof value === 'string' && (value.includes('https://') || value.includes('http://'))) {
            const isImage = /\.(jpg|jpeg|png|webp|gif|svg)(\?|$)/i.test(value);
            if (!isImage && /url|link|product/i.test(key.toLowerCase())) {
              return value.startsWith('www.') ? `https://${value}` : value;
            }
          }
        }
        return undefined;
      };


      const priceValue = getPriceField();
      const ratingValue = getRatingField();
      const features: string[] = [];
      
      Object.entries(it).forEach(([key, value]) => {
        const isIdField = /^id$|^sid$|product_id|service_id/i.test(key);
        const isReasoningField = key === 'reasoning';
        const isPriceField = /price|cost|amount|mrp|value/i.test(key);
        const isRatingField = /rating|score|stars/i.test(key);
        const isImageField = /image|img|photo|picture/i.test(key) && typeof value === 'string' && value.startsWith('http');
        const isUrlField = /url|link/i.test(key) && typeof value === 'string' && value.startsWith('http');
        
        if (isIdField || isReasoningField || isPriceField || isRatingField || isImageField || isUrlField) {
          return;
        }


        if (typeof value === 'string' && value.length > 0 && value.length < 500) {
          if (value.startsWith('http') || value.startsWith('www.')) return;
          const formattedKey = key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim().replace(/\b\w/g, l => l.toUpperCase());
          features.push(`${formattedKey}: ${value}`);
        } else if (typeof value === 'number') {
          const formattedKey = key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim().replace(/\b\w/g, l => l.toUpperCase());
          if (key.toLowerCase().includes('percentage')) {
            features.push(`${formattedKey}: ${value}%`);
          } else if (key.toLowerCase().includes('score')) {
            features.push(`${formattedKey}: ${value}/10`);
          } else {
            features.push(`${formattedKey}: ${value}`);
          }
        }
      });


      if (it.reasoning) {
        const reasoning = it.reasoning;
        if (reasoning.Why || reasoning.why) {
          features.unshift(`Why: ${reasoning.Why || reasoning.why}`);
        }
        if (reasoning.What || reasoning.what) {
          features.push(`What: ${reasoning.What || reasoning.what}`);
        }
      }


      return {
        id: String(it.id || it.SID || it.product_id || it.service_id || idx + 1),
        title: getTitleField(),
        description: getDescriptionField(),
        image: getImageField(),
        url: getUrlField(),
        features: features,
        price: priceValue || undefined,
        rating: ratingValue || undefined,
        currency: 'USD',
        reviews: undefined,
        availability: 'in-stock' as const
      };
    });
  };


  const handleRecommendationsResponse = (payload: any) => {
    const outer = payload || {};
    const recommendations = Array.isArray(outer?.recommendations)
      ? outer.recommendations
      : (outer?.message && Array.isArray(outer.message.recommendations) ? outer.message.recommendations : []);
    const msgText = typeof outer?.message === 'string'
      ? outer.message
      : (outer?.message?.message && typeof outer.message.message === 'string' ? outer.message.message : 'Recommended for you');
    if (!Array.isArray(recommendations) || recommendations.length === 0) {
      setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: msgText, isLoading: false } : m));
      return;
    }
    const products = mapRecommendations(recommendations);
    setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: msgText, isLoading: false, products } : m));
    setCtaActions(undefined);
    setFeedbackOptions(undefined);
  };


  const handleBotCtaResponse = (payload: any) => {
    const outer = payload || {};
    let msgText = outer?.message?.message || outer?.message || 'Here are some next steps';
    const ctas: string[] = outer?.message?.cta_fields || outer?.cta_fields || [];
    
    if (typeof msgText === 'object' || !msgText || msgText.trim() === '') {
      msgText = 'Here are some next steps';
    }
    
    setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: msgText, isLoading: false } : m));
    setQuizOptions(undefined);
    setFeedbackOptions(undefined);
    setCtaActions(ctas);
  };


  const handleBotFeedbackResponse = (payload: any) => {
    const outer = payload || {};
    const msgText = outer?.message?.message || outer?.message || 'Please share your feedback';
    const opts: string[] = outer?.message?.feedback_options || outer?.feedback_options || [];
    
    const feedbackWithIcons = opts.map(opt => {
      const lower = opt.toLowerCase();
      if (lower.includes('satisfied') && !lower.includes('unsatisfied')) return '😊 Satisfied';
      if (lower.includes('neutral')) return '😐 Neutral';
      if (lower.includes('unsatisfied')) return '😞 Unsatisfied';
      return opt;
    });
    
    setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: msgText, isLoading: false } : m));
    setQuizOptions(undefined);
    setCtaActions(undefined);
    setFeedbackOptions(feedbackWithIcons);
  };


  const sendQuery = async (query: string) => {
    if (!query.trim()) return;
    const sid = sessionId;
    if (!sid || !tenantId) return;
    
    const userMsg: SimpleChatMessage = { id: uuidv4(), role: 'user', text: query };
    setMessages(prev => [...prev, userMsg, { id: uuidv4(), role: 'ai', text: '', isLoading: true }]);
    
    setCtaActions(undefined);
    setFeedbackOptions(undefined);
    setIsLoading(true);
    try {
      const data = await botQuery({
        tenantId,
        sessionId: sid,
        query,
        actionInfo: {}
      });
      const hasRecsNested = data?.message && typeof data.message === 'object' && Array.isArray(data.message.recommendations);
      if (data?.action && data.action !== 'chat') {
        if (data.action === 'quiz') {
          handleBotQuizResponse(data);
        } else if (data.action === 'recommendations') {
          handleRecommendationsResponse(data);
        } else if (data.action === 'cta') {
          handleBotCtaResponse(data);
        } else if (data.action === 'feedback') {
          handleBotFeedbackResponse(data);
        } else {
          handleBotChatResponse(data);
        }
      } else if (hasRecsNested) {
        handleRecommendationsResponse(data);
      } else {
        handleBotChatResponse(data);
      }
    } catch (e) {
      console.error('Query failed', e);
      setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: 'Request failed. Try again.', isLoading: false } : m));
    } finally {
      setIsLoading(false);
    }
  };


  const answerQuizOption = async (optionValue: number) => {
    if (isLoading) return;
    const sid = sessionId;
    if (!sid || (!currentQuestionId && currentQuestionNo == null && currentQuestionNumeric == null) || !tenantId) return;
    
    const chosenLabel = quizOptions?.find(o => o.value === optionValue)?.label || `Option ${optionValue}`;
    
    const userMsg: SimpleChatMessage = { id: uuidv4(), role: 'user', text: chosenLabel };
    setMessages(prev => [...prev, userMsg, { id: uuidv4(), role: 'ai', text: '', isLoading: true }]);
    
    setCtaActions(undefined);
    setFeedbackOptions(undefined);
    setIsLoading(true);
    setQuizOptions(undefined);
    
    try {
      const questionNoToSend = ((): number => {
        if (currentQuestionNumeric != null) return currentQuestionNumeric;
        if (currentQuestionNo != null) return currentQuestionNo;
        return 0;
      })();
      
      const data = await botQuery({
        tenantId,
        sessionId: sid,
        query: chosenLabel, 
        actionInfo: { question_no: questionNoToSend, option_no: optionValue - 1 }
      });
      
      if (data?.action === 'quiz') {
        handleBotQuizResponse(data);
      } else if (data?.action === 'cta') {
        handleBotCtaResponse(data);
      } else if (data?.action === 'feedback') {
        handleBotFeedbackResponse(data);
      } else if (data?.action === 'recommendations') {
        handleRecommendationsResponse(data);
      } else {
        handleBotChatResponse(data);
        setCurrentQuestionNo(null);
        setCurrentQuestionId(null);
        setCurrentQuestionNumeric(null);
      }
    } catch (e) {
      console.error('Quiz answer failed', e);
      setMessages(prev => prev.map(m => m.isLoading ? { ...m, text: 'Failed to submit answer. Try again.', isLoading: false } : m));
    } finally {
      setIsLoading(false);
    }
  };


  // ✨ NEW: Helper function to detect config changes
  const hasConfigChanged = (oldConfig: BrandingInfo, newConfig: BrandingInfo): boolean => {
    return (
      oldConfig.bot_name !== newConfig.bot_name ||
      oldConfig.colour_code !== newConfig.colour_code ||
      oldConfig.ai_personality !== newConfig.ai_personality ||
      oldConfig.greeting_message !== newConfig.greeting_message ||
      oldConfig.logo_url !== newConfig.logo_url
    );
  };


  if (!brandingInfo) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }


  return (
    <div 
      className={`${isMaximized ? 'w-full h-full' : 'w-full max-w-3xl mx-auto mt-8 h-[90%]'} bg-white border rounded-lg shadow flex flex-col`}
      style={{ 
        '--primary-color': brandingInfo.colour_code,
        '--primary-rgb': hexToRgb(brandingInfo.colour_code) 
      } as React.CSSProperties}
    >
      <ChatHeader 
        isMaximized={isMaximized} 
        onToggleMaximize={() => setIsMaximized(!isMaximized)} 
        onMouseDown={() => {}}
        botName={brandingInfo.bot_name}
        primaryColor={brandingInfo.colour_code}
        logoUrl={brandingInfo.logo_url}
      />
      <SupportBanner 
        onClick={() => sendQuery('I need human support')}
        primaryColor={brandingInfo.colour_code}
      />
      
      <div className="px-4 py-2 border-b bg-gray-50 flex justify-end">
        <button
          onClick={resetSession}
          disabled={isLoading}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1 px-3 py-1 rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          New Session
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map(msg => (
          <MessageBubble
            key={msg.id}
            message={{
              id: msg.id,
              type: msg.role === 'user' ? 'user' : 'ai',
              timestamp: new Date(),
              content: { type: 'text', data: { text: msg.text } },
              isLoading: msg.isLoading,
              products: msg.products
            }}
            onUserResponse={async () => {}}
            botName={brandingInfo.bot_name}
            logoUrl={brandingInfo.logo_url}
            primaryColor={brandingInfo.colour_code}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="border-t bg-white">
        <ChatInput
          onSendMessage={sendQuery}
          isLoading={isLoading}
          placeholder={sessionId ? 'Ask me anything!' : 'Initializing session...'}
          quickOptions={quizOptions}
          onQuickOptionSelect={answerQuizOption}
          quickActions={
            !quizOptions || quizOptions.length === 0
              ? (feedbackOptions && feedbackOptions.length > 0
                  ? feedbackOptions
                  : ctaActions)
              : undefined
          }
        />
      </div>
    </div>
  );
};


const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '59, 130, 246';
};


export default SimpleChat;
