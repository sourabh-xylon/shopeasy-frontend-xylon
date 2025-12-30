import React, { useState } from 'react';
import { sanitizeInput } from './utils';

interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
  placeholder?: string;
  quickOptions?: { label: string; value: number }[];
  onQuickOptionSelect?: (value: number) => Promise<void>;
  quickActions?: string[];
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  isLoading, 
  placeholder = "Ask me anything about products...",
  quickOptions,
  onQuickOptionSelect,
  quickActions,
}) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading || isSending) return;

    const sanitizedMessage = sanitizeInput(trimmedMessage);
    setMessage('');
    setIsSending(true);
    try {
      await onSendMessage(sanitizedMessage);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleQuickAction = async (action: string) => {
    if (isLoading || isSending) return;
    setIsSending(true);
    try {
      await onSendMessage(action);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickOptionClick = async (value: number) => {
    if (isLoading || isSending) return;
    if (!onQuickOptionSelect) return;
    setIsSending(true);
    try {
      await onQuickOptionSelect(value);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      {/* Quick responses container */}
      {!isLoading && !isSending && quickOptions && quickOptions.length > 0 && (
        <div
          className="rounded-lg p-3"
          style={{ backgroundColor: 'rgba(var(--primary-rgb, 59,130,246), 0.08)' }}
        >
          <div className="flex items-center gap-2 text-sm font-medium mb-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-sparkles w-4 h-4"
              style={{ color: 'var(--primary-color, #3B82F6)' }}
            >
              <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
              <path d="M20 3v4"></path>
              <path d="M22 5h-4"></path>
              <path d="M4 17v2"></path>
              <path d="M5 18H3"></path>
            </svg>
            <span style={{ color: 'var(--primary-color, #3B82F6)' }}>Quick responses:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickOptions.map((opt, index) => (
              <button
                key={`${opt.value}-${index}`}
                onClick={() => handleQuickOptionClick(opt.value)}
                className="px-3 py-1 text-xs rounded-full transition-colors border"
                style={{
                  backgroundColor: '#ffffff',
                  color: 'var(--primary-color, #3B82F6)',
                  borderColor: 'rgba(var(--primary-rgb, 59,130,246), 0.35)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'rgba(var(--primary-rgb, 59,130,246), 0.12)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#ffffff';
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Generic quick actions */}
      {!isLoading && !isSending && (!quickOptions || quickOptions.length === 0) && quickActions && quickActions.length > 0 && (
        <div
          className="rounded-lg p-3"
          style={{ backgroundColor: 'rgba(var(--primary-rgb, 59,130,246), 0.08)' }}
        >
          <div className="flex items-center gap-2 text-sm font-medium mb-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-sparkles w-4 h-4"
              style={{ color: 'var(--primary-color, #3B82F6)' }}
            >
              <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
              <path d="M20 3v4"></path>
              <path d="M22 5h-4"></path>
              <path d="M4 17v2"></path>
              <path d="M5 18H3"></path>
            </svg>
            <span style={{ color: 'var(--primary-color, #3B82F6)' }}>Quick actions:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => (
              <button
                key={`${action}-${index}`}
                onClick={() => handleQuickAction(action)}
                className="px-3 py-1 text-xs rounded-full transition-colors border"
                style={{
                  backgroundColor: '#ffffff',
                  color: 'var(--primary-color, #3B82F6)',
                  borderColor: 'var(--primary-color, #3B82F6)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'rgba(var(--primary-rgb, 59,130,246), 0.1)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#ffffff';
                }}
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex items-end gap-3 p-2">
        <div className="flex-1 relative">
          {quickOptions && quickOptions.length > 0 && (
            <div className="flex col gap-1 mb-1 pl-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-keyboard w-4 h-4 transition-colors text-gray-400"><path d="M10 8h.01"></path><path d="M12 12h.01"></path><path d="M14 8h.01"></path><path d="M16 12h.01"></path><path d="M18 8h.01"></path><path d="M6 8h.01"></path><path d="M7 16h10"></path><path d="M8 12h.01"></path><rect width="20" height="16" x="2" y="4" rx="2"></rect></svg>
              <small>Use options above or Ask me anything!</small>
            </div>
          )}

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading || isSending}
            className="flex h-10 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 w-full text-sm border-2 rounded-2xl px-4 py-3 pr-12 transition-all duration-200 resize-none border-gray-300 bg-gray-50 focus:bg-white"
            style={{
              outline: 'none',
              borderColor: 'var(--input-border, #D1D5DB)',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--primary-color, #3B82F6)';
              e.currentTarget.style.boxShadow = '0 0 0 4px rgba(var(--primary-rgb, 59,130,246), 0.20)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--input-border, #D1D5DB)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!message.trim() || isLoading || isSending}
          className="flex items-center justify-center w-12 h-12 rounded-full transition-all"
          style={{
            backgroundColor: (!message.trim() || isLoading || isSending)
              ? '#f3f4f6'
              : 'var(--primary-color, #3B82F6)',
            color: (!message.trim() || isLoading || isSending) ? '#9ca3af' : '#ffffff',
            cursor: (!message.trim() || isLoading || isSending) ? 'not-allowed' : 'pointer',
            boxShadow: (!message.trim() || isLoading || isSending) ? 'none' : '0 10px 15px -3px rgba(0,0,0,0.1)',
          }}
          onMouseEnter={(e) => {
            if (!message.trim() || isLoading || isSending) return;
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--primary-color, #3B82F6)';
          }}
          onMouseLeave={(e) => {
            if (!message.trim() || isLoading || isSending) return;
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--primary-color, #3B82F6)';
          }}
        >
          {isLoading || isSending ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2" style={{ borderColor: '#ffffff' }}></div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-send w-5 h-5" style={{ color: '#ffffff' }}>
              <path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path>
            </svg>
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
