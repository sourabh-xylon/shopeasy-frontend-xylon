import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, ChatState, UserResponse, generateChatId } from './types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import ChatHeader from './components/ChatHeader';
import SupportBanner from './components/SupportBanner';
import { createSession, submitLeadGen, nextQuestion, getRecommendations, chatQuery } from '../../utils/quizApi';


interface ChatWindowProps {
  tenantId: string;
  quizJobId?: string | null;
  quizStatus?: string | null;
}


const isImageUrl = (url: string): boolean => {
  return /\.(jpg|jpeg|png|webp|gif|svg|bmp|ico)(\?|$)/i.test(url);
};


const extractUrlsFromObject = (obj: any): { imageUrls: string[]; productUrls: string[] } => {
  const imageUrls: string[] = [];
  const productUrls: string[] = [];
  
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === 'string' && (value.includes('https://') || value.includes('http://'))) {
      if (isImageUrl(value)) {
        if (!imageUrls.includes(value)) imageUrls.push(value);
      } else {
        if (!productUrls.includes(value)) productUrls.push(value);
      }
    }
  });
  
  return { imageUrls, productUrls };
};


const ExpandableProductCard: React.FC<{ product: any; brandColor?: string }> = ({ product, brandColor = '#3B82F6' }) => {
  const [isExpanded, setIsExpanded] = useState(false);


  const { imageUrls, productUrls } = extractUrlsFromObject(product);
  const imageUrl = imageUrls[0] || null;
  const productUrl = productUrls[0] || null;


  const getTitle = (): string => {
    for (const [key, value] of Object.entries(product)) {
      if (typeof value === 'string' && /name|title|product/i.test(key)) {
        return String(value);
      }
    }
    return 'Product';
  };


  const getDescription = (): string => {
    if (product.reasoning?.Why || product.reasoning?.why) {
      return product.reasoning.Why || product.reasoning.why;
    }
    for (const [key, value] of Object.entries(product)) {
      if (typeof value === 'string' && /description|details|desc/i.test(key)) {
        return String(value);
      }
    }
    return '';
  };


  const getPrice = (): string | null => {
    if (product.price) return String(product.price);
    for (const [key, value] of Object.entries(product)) {
      if (/price|cost|amount|mrp|value/i.test(key) && (typeof value === 'string' || typeof value === 'number')) {
        return String(value);
      }
    }
    return null;
  };


  const getRating = (): number | null => {
    if (product.rating && typeof product.rating === 'number') return product.rating;
    for (const [key, value] of Object.entries(product)) {
      if (/rating|score|stars/i.test(key)) {
        const num = typeof value === 'string' ? parseFloat(value) : Number(value);
        if (!isNaN(num) && num >= 0 && num <= 5) return num;
      }
    }
    return null;
  };


  const title = getTitle();
  const description = getDescription();
  const price = getPrice();
  const rating = getRating();


  const features: string[] = [];
  if (Array.isArray(product.features)) {
    features.push(...product.features);
  }
  if (product.reasoning?.What || product.reasoning?.what) {
    features.push(`💡 ${product.reasoning.What || product.reasoning.what}`);
  }


  return (
    <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
      <div className="w-full overflow-hidden bg-gray-100">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full group-hover:scale-105 transition-transform" 
            onError={(e) => {(e.target as HTMLImageElement).style.display = 'none';}}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        {(price || rating) && (
          <div className="flex items-center justify-between mb-3">
            {price && (
              <div className="text-lg font-bold text-gray-900">
                {price.includes('₹') || price.includes('$') ? price : `₹${price}`}
              </div>
            )}
            {rating && rating > 0 && rating <= 5 && (
              <div className="flex items-center gap-1">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-gray-600 font-medium">{rating.toFixed(1)}</span>
              </div>
            )}
          </div>
        )}


        {title && (
          <h3 className="font-semibold text-gray-900 mb-2 text-base line-clamp-2" title={title}>{title}</h3>
        )}


        {description && (
          <div className="mb-3">
            <p className={`text-sm text-gray-600 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`} title={description}>{description}</p>
          </div>
        )}


        {features.length > 0 && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-1.5">
              {(isExpanded ? features : features.slice(0, 2)).map((feature: string, i: number) => {
                let featureStyle = "inline-flex items-center rounded-full text-[10px] px-2 py-1 max-w-full";
                if (feature.startsWith('✓')) featureStyle += " bg-green-50 text-green-700 border border-green-200";
                else if (feature.startsWith('💡')) featureStyle += " bg-blue-50 text-blue-700 border border-blue-200";
                else if (feature.startsWith('⚠️')) featureStyle += " bg-yellow-50 text-yellow-700 border border-yellow-200";
                else if (feature.includes('Match:')) featureStyle += " bg-purple-50 text-purple-700 border border-purple-200 font-semibold";
                else featureStyle += " bg-gray-50 text-gray-700 border border-gray-200";
                return (
                  <span key={i} className={featureStyle} title={feature}>
                    {feature.length > 50 && !isExpanded ? `${feature.substring(0, 50)}...` : feature}
                  </span>
                );
              })}
            </div>
          </div>
        )}


        <div className="mt-auto flex justify-between items-center pt-2">
          {productUrl ? (
            <a href={productUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-medium px-3 py-1.5 rounded-lg text-white transition-colors hover:opacity-90" style={{ backgroundColor: brandColor }}>
              View Product
            </a>
          ) : (
            <button disabled className="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed">No Link</button>
          )}
          
          {features.length > 2 && (
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-xs text-gray-500 hover:text-gray-700 font-medium transition-colors">
              {isExpanded ? (
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                  Show Less
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  See More
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};


const ProductCarousel: React.FC<{ products: any[]; brandColor?: string }> = ({ products, brandColor = '#3B82F6' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextProduct = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
  };

  const prevProduct = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  if (products.length === 0) return null;

  return (
    <div className="relative">
      <div>
        <ExpandableProductCard product={products[currentIndex]} brandColor={brandColor} />
      </div>

      {products.length > 1 && (
        <>
          <button
            onClick={prevProduct}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors z-10"
            aria-label="Previous product"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={nextProduct}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors z-10"
            aria-label="Next product"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div className="flex justify-center gap-2 mt-4">
            {products.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentIndex ? 'w-6' : 'bg-gray-300'
                }`}
                style={idx === currentIndex ? { backgroundColor: brandColor } : {}}
                aria-label={`Go to product ${idx + 1}`}
              />
            ))}
          </div>

          <div className="text-center mt-2 text-sm text-gray-600">
            Product {currentIndex + 1} of {products.length}
          </div>
        </>
      )}
    </div>
  );
};


const ChatWindow: React.FC<ChatWindowProps> = ({ tenantId, quizJobId, quizStatus }) => {
  const [chatState, setChatState] = useState<ChatState>({ messages: [], isLoading: false, error: null });
  const [isMaximized, setIsMaximized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<'left' | 'center' | 'right'>('right');
  const [dragStartX, setDragStartX] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pendingOptions, setPendingOptions] = useState<{ label: string; value: number }[] | undefined>(undefined);
  const [currentQuestionNo, setCurrentQuestionNo] = useState<number>(0);
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [leadGen, setLeadGen] = useState<{ name?: string; phone?: string; done: boolean }>({ done: false });
  const [postQuizActions, setPostQuizActions] = useState<string[] | null>(null);


  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);


  const extractQuestionPayload = (resp: any) => {
    const q = Array.isArray(resp?.questions) ? resp.questions[0] : resp;
    if (!q) return null;
    const text: string | undefined = q.text ?? q.question_text ?? q.question;
    const questionId: string | undefined = q.question_id || resp?.question_id;
    const optsSrc = q.options ?? resp.options ?? [];
    const options = (Array.isArray(optsSrc) ? optsSrc : []).map((opt: any, idx: number) => ({
      label: typeof opt === 'string' ? opt : (opt.option_text ?? opt.text ?? String(opt)),
      value: idx + 1,
    }));
    const stepNo = ((): number | undefined => {
      if (typeof q.step_no !== 'undefined') {
        const n = parseInt(String(q.step_no), 10);
        return Number.isNaN(n) ? undefined : n;
      }
      if (typeof resp?.step_no !== 'undefined') {
        const n = parseInt(String(resp.step_no), 10);
        return Number.isNaN(n) ? undefined : n;
      }
      return undefined;
    })();
    return { text, options, stepNo, questionId };
  };


  const mapRecommendationsToProducts = (rec: any) => {
    const items = rec?.recommendations || rec?.products || rec?.items || rec?.data || [];
    return (items as any[]).map((item: any, idx: number) => ({ id: String(item.id || idx + 1), ...item }));
  };


  const fetchAndShowRecommendations = async () => {
    try {
      const sid = sessionId;
      if (!sid) return;
      setChatState(prev => ({ ...prev, isLoading: true }));
      const loadingMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: '' } }, isLoading: true };
      setChatState(prev => ({ ...prev, messages: [...prev.messages, loadingMessage] }));
      const recResponse = await getRecommendations(tenantId, sid);
      let recommendationsData;
      let messageText = 'Here are your personalized recommendations:';
      if (recResponse.message && recResponse.message.recommendations) {
        messageText = recResponse.message.message || messageText;
        recommendationsData = recResponse.message.recommendations;
      } else if (recResponse.recommendations) {
        recommendationsData = recResponse.recommendations;
      } else {
        recommendationsData = recResponse;
      }
      if (!Array.isArray(recommendationsData) || recommendationsData.length === 0) {
        setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.filter(m => !m.isLoading).concat({ id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: 'No recommendations found.' } } }) }));
        return;
      }
      const products = mapRecommendationsToProducts({ recommendations: recommendationsData });
      const recommendationsMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'mixed', data: { components: [{ text: messageText }, { products: products }] } } };
      setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.filter(m => !m.isLoading).concat(recommendationsMessage) }));
      const actions = recResponse.post_quiz_actions || recResponse.quick_actions || ['Book Appointment', 'Get a call back', 'View More Products'];
      setPostQuizActions(actions);
    } catch (e) {
      console.error('Fetching recommendations failed', e);
      setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.filter(m => !m.isLoading), error: 'Failed to fetch recommendations.' }));
    }
  };


  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); };
  useEffect(() => { scrollToBottom(); }, [chatState.messages]);


  useEffect(() => {
    const init = async () => {
      try {
        const res = await createSession();
        const sid = res.session_id || res.sessionId || res.id;
        if (sid) setSessionId(sid);
      } catch (e) {
        console.error('Failed to create session', e);
      }
      const welcomeMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: "Hi! I'm Zoe. I'll help you find the perfect services tailored just for you.\n\nTo get started, what's your name?" } } };
      setChatState(prev => ({ ...prev, messages: [welcomeMessage] }));
    };
    init();
  }, []);


  const handleHumanSupport = async () => { await sendChatMessage("I need help to connect with human support"); };
  const handleMouseDown = (e: React.MouseEvent) => { if (isMaximized) return; setIsDragging(true); setDragStartX(e.clientX); };
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || isMaximized) return;
    const deltaX = e.clientX - dragStartX;
    const screenWidth = window.innerWidth;
    if (deltaX < -screenWidth / 3) { setPosition('left'); }
    else if (deltaX > screenWidth / 3) { setPosition('right'); }
    else { setPosition('center'); }
  };
  const handleMouseUp = () => { setIsDragging(false); };


  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStartX]);


  const ensureSession = async (): Promise<string | null> => {
    if (sessionId) return sessionId;
    try {
      const res = await createSession();
      const sid = res.session_id || res.sessionId || res.id;
      if (sid) setSessionId(sid);
      return sid || null;
    } catch (e) {
      console.error('Failed to create session', e);
      return null;
    }
  };


  const sendChatMessage = async (message: string): Promise<void> => {
    try {
      setPostQuizActions(null);
      setChatState(prev => ({ ...prev, isLoading: true, error: null }));
      const userMessage: ChatMessage = { id: generateChatId(), type: 'user', timestamp: new Date(), content: { type: 'text', data: { text: message } } };
      setChatState(prev => ({ ...prev, messages: [...prev.messages, userMessage] }));
      const loadingMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: '' } }, isLoading: true };
      setChatState(prev => ({ ...prev, messages: [...prev.messages, loadingMessage] }));
      const activeSessionId = await ensureSession();
      if (activeSessionId && !leadGen.done) {
        const text = message.trim();
        if (!leadGen.name) {
          setLeadGen(prev => ({ ...prev, name: text }));
          const askPhone: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: `Nice to meet you, ${text}! Please share your phone number to personalize your experience.` } } };
          setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.filter(m => !m.isLoading).concat(askPhone) }));
          return;
        }
        if (!leadGen.phone) {
          const digits = text.replace(/\D/g, '');
          const isValid = digits.length >= 7 && digits.length <= 15;
          if (!isValid) {
            const retryMsg: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: 'That doesn\'t look like a phone number. Please enter digits only (e.g., 9876543210).' } } };
            setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.filter(m => !m.isLoading).concat(retryMsg) }));
            return;
          }
          try {
            await submitLeadGen(tenantId, activeSessionId, { name: leadGen.name!, contact_no: digits, email_id: 'guest@example.com' });
            setLeadGen({ name: leadGen.name, phone: digits, done: true });
            const ackMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: `Nice to meet you, ${leadGen.name}! To provide you with the most personalized service recommendations, please answer following question.` } } };
            setChatState(prev => ({ ...prev, messages: prev.messages.filter(m => !m.isLoading).concat(ackMessage) }));
            const firstQ = await nextQuestion(tenantId, activeSessionId);
            const parsed = extractQuestionPayload(firstQ);
            if (parsed?.text) {
              setCurrentQuestionNo(parsed.stepNo ?? 1);
              setCurrentQuestionId(parsed.questionId ?? null);
              setPendingOptions(parsed.options);
              const qMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: parsed.text } } };
              setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.concat(qMessage) }));
            } else {
              setPendingOptions(undefined);
              setCurrentQuestionNo(0);
              await fetchAndShowRecommendations();
            }
            return;
          } catch (e) {
            console.error('Lead-gen/quiz flow failed', e);
            setChatState(prev => ({ ...prev, isLoading: false, error: 'Something went wrong. Please try again.' }));
            return;
          }
        }
      }
      const sidForChat = await ensureSession();
      if (sidForChat) {
        try {
          const resp = await chatQuery(tenantId, sidForChat, message);
          if (resp.action === 'recommendations' && (resp.message?.recommendations || resp.recommendations)) {
            let messageText = 'Here are your personalized recommendations:';
            let recommendationsData;
            if (resp.message && resp.message.recommendations) {
              messageText = resp.message.message || messageText;
              recommendationsData = resp.message.recommendations;
            } else if (resp.recommendations) {
              recommendationsData = resp.recommendations;
            }
            if (Array.isArray(recommendationsData) && recommendationsData.length > 0) {
              const products = mapRecommendationsToProducts({ recommendations: recommendationsData });
              const recommendationsMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'mixed', data: { components: [{ text: messageText }, { products: products }] } } };
              setChatState(prev => ({ ...prev, messages: prev.messages.filter(m => !m.isLoading).concat(recommendationsMessage), isLoading: false }));
              const actions = resp.post_quiz_actions || resp.quick_actions || ['Book Appointment', 'Get a call back', 'View More Products'];
              setPostQuizActions(actions);
              return;
            }
          }
          const text = resp.response || resp.message || JSON.stringify(resp);
          setChatState(prev => ({ ...prev, messages: prev.messages.filter(m => !m.isLoading).concat({ id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text } } }), isLoading: false }));
        } catch (err) {
          console.error('chatQuery failed', err);
          setChatState(prev => ({ ...prev, isLoading: false, error: 'Failed to fetch response.' }));
        }
        return;
      }
      setChatState(prev => ({ ...prev, isLoading: false, error: 'Unable to start chat session. Please try again.' }));
    } catch (error) {
      console.error('Error sending chat message:', error);
      setChatState(prev => ({ ...prev, isLoading: false, error: 'Failed to send message. Please try again.', messages: prev.messages.filter(msg => !msg.isLoading) }));
    }
  };


  const handleQuickOptionSelect = async (optionValue: number) => {
    const selLabel = pendingOptions?.find(o => o.value === optionValue)?.label || `Option ${optionValue}`;
    const userAck: ChatMessage = { id: generateChatId(), type: 'user', timestamp: new Date(), content: { type: 'text', data: { text: selLabel } } };
    setChatState(prev => ({ ...prev, messages: prev.messages.concat(userAck), isLoading: true, error: null }));
    if (!sessionId) { setChatState(prev => ({ ...prev, isLoading: false })); return; }
    try {
      const lastQuestionNumber = currentQuestionId ? parseInt(currentQuestionId.split("_")[1] || '', 10) : undefined;
      const nextQ = await nextQuestion(tenantId, sessionId, lastQuestionNumber, optionValue-1);
      const parsed = extractQuestionPayload(nextQ);
      if (parsed?.text) {
        setCurrentQuestionNo(parsed.stepNo ?? currentQuestionNo + 1);
        setCurrentQuestionId(parsed.questionId ?? null);
        setPendingOptions(parsed.options);
        const qMessage: ChatMessage = { id: generateChatId(), type: 'ai', timestamp: new Date(), content: { type: 'text', data: { text: parsed.text } } };
        setChatState(prev => ({ ...prev, isLoading: false, messages: prev.messages.concat(qMessage) }));
      } else {
        setPendingOptions(undefined);
        setCurrentQuestionNo(0);
        await fetchAndShowRecommendations();
      }
    } catch (e) {
      console.error('Fetching next question failed', e);
      setChatState(prev => ({ ...prev, isLoading: false, error: 'Failed to load next question.' }));
    }
  };


  const handleUserResponse = async (response: UserResponse): Promise<void> => {
    let messageText = '';
    switch (response.type) {
      case 'quiz':
        const quizData = response.data as any;
        messageText = `Selected: ${quizData.selectedOptions.join(', ')}`;
        break;
      case 'form':
        const formData = response.data as any;
        const fieldValues = Object.values(formData.fields).join(', ');
        messageText = `Form submitted: ${fieldValues}`;
        break;
      case 'text':
        messageText = (response.data as any).text;
        break;
    }
    await sendChatMessage(messageText);
  };


  const getPositionClasses = () => {
    if (isMaximized) return 'fixed inset-0 z-50';
    const baseClasses = 'fixed bottom-4 z-50 transition-all duration-300';
    switch (position) {
      case 'left': return `${baseClasses} left-4`;
      case 'center': return `${baseClasses} left-1/2 transform -translate-x-1/2`;
      case 'right':
      default: return `${baseClasses} right-4`;
    }
  };


  const getSizeClasses = () => { if (isMaximized) return 'w-full h-full'; return 'w-[450px] h-[660px]'; };


  return (
    <div ref={chatRef} className={`${getPositionClasses()} ${getSizeClasses()} bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col overflow-hidden`} style={{ cursor: isDragging ? 'grabbing' : 'default' }}>
      <ChatHeader isMaximized={isMaximized} onToggleMaximize={() => setIsMaximized(!isMaximized)} onMouseDown={handleMouseDown} />
      <SupportBanner onClick={handleHumanSupport} />
      <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-24" style={{ backgroundColor: '#eff6ff' }}>
        {chatState.messages.map((message) => {
          if (message.content.type === 'mixed' && (message.content.data as any).components && (message.content.data as any).components.some((comp: any) => comp.products)) {
            const components = (message.content.data as any).components;
            const textComponent = components.find((comp: any) => comp.text);
            const productComponent = components.find((comp: any) => comp.products);
            return (
              <div key={message.id} className="flex justify-start group">
                <div className="flex items-start space-x-3 max-w-2xl">
                  <div className="flex-shrink-0 rounded-full overflow-hidden border border-gray-200 bg-white w-[30px] h-[30px] md:w-[50px] md:h-[50px]">
                    <div className="w-full h-full flex items-center justify-center bg-blue-500 text-white">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl px-5 py-4 shadow-md border border-gray-100 w-full">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wide font-semibold pb-2 border-b border-gray-100 text-blue-600">
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        AI Assistant
                      </span>
                      <span className="flex items-center gap-1 normal-case text-xs text-gray-500">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        Online
                      </span>
                    </div>
                    {textComponent && <div className="text-gray-800 mt-3 mb-4"><p>{textComponent.text}</p></div>}
                    {productComponent && (
                      <ProductCarousel products={productComponent.products} brandColor="#3B82F6" />
                    )}
                    <div className="mt-4 flex items-center gap-1 text-xs text-gray-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          }
          return <MessageBubble key={message.id} message={message} onUserResponse={handleUserResponse} />;
        })}
        <div ref={messagesEndRef} />
      </div>
      {chatState.error && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200">
          <p className="text-sm text-red-600">{chatState.error}</p>
        </div>
      )}
      <div className="border-t border-gray-200 bg-white rounded-b-lg">
        <ChatInput onSendMessage={sendChatMessage} isLoading={chatState.isLoading} placeholder="Use options above or Ask me anything!" quickOptions={pendingOptions} onQuickOptionSelect={handleQuickOptionSelect} quickActions={postQuizActions || undefined} />
      </div>
    </div>
  );
};


export default ChatWindow;
