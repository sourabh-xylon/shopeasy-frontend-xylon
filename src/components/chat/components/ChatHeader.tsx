import React, { useMemo } from 'react';
import { useAppSelector } from '../../../store/hooks';



interface ChatHeaderProps {
  isMaximized: boolean;
  onToggleMaximize: () => void;
  onMouseDown: (e: React.MouseEvent) => void;
  botName?: string;
  primaryColor?: string;
  logoUrl?: string;
}



const ChatHeader: React.FC<ChatHeaderProps> = ({
  isMaximized,
  onToggleMaximize,
  onMouseDown,
  botName,
  primaryColor,
  logoUrl
}) => {
  const onboardingAiLogo = useAppSelector((state) => state.onboarding.ai_personality?.logo_url);



  const brandLogo = useMemo(() => {
    try {
      if (logoUrl) return logoUrl;
      if (onboardingAiLogo) return onboardingAiLogo;
      const keys = ['shoptimism_brand_info', 'brandInfo'];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const obj = JSON.parse(raw);
        const url = obj.chat_icon_url || obj.logo_url || obj.ai_personality?.logo_url;
        if (typeof url === 'string' && url.length > 0) return url;
      }
    } catch {}
    return undefined;
  }, [logoUrl, onboardingAiLogo]);



  if (!botName || !primaryColor) return null;


  return (
    <div
      className={`px-4 py-2 text-white flex items-center justify-between cursor-grab`}
      style={{ backgroundColor: primaryColor }}
      onMouseDown={onMouseDown}
    >
      <div className="flex items-center gap-2">
        {/* Avatar with subtle border and inner ring */}
        <div
          className="relative rounded-full overflow-hidden flex items-center justify-center"
          style={{
            width: '32px',
            height: '32px',
            border: '1px solid rgba(255,255,255,0.35)',
            boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'saturate(120%) blur(2px)'
          }}
        >
          {brandLogo ? (
            <img
              src={brandLogo}
              alt={botName}
              className="w-full h-full object-cover"
              onError={(e) => {
                const parent = (e.target as HTMLImageElement).parentElement;
                if (parent) {
                  const fallback = document.createElement('div');
                  fallback.className = 'w-full h-full flex items-center justify-center text-white font-semibold text-sm';
                  fallback.style.backgroundColor = primaryColor;
                  fallback.textContent = botName.charAt(0).toUpperCase();
                  parent.replaceChildren(fallback);
                }
              }}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white font-semibold text-sm"
              style={{ backgroundColor: primaryColor }}
            >
              {botName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>



        <div>
          <h3 className="font-semibold text-sm">{botName}</h3>
          <p className="text-xs opacity-90">AI Assistant</p>
        </div>
      </div>



      <div className="flex items-center gap-2">
        <button
          onClick={onToggleMaximize}
          className="p-1 hover:bg-white hover:bg-opacity-20 rounded"
        >
          {isMaximized ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-maximize2 w-4 h-4"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" x2="14" y1="3" y2="10"></line><line x1="3" x2="10" y1="21" y2="14"></line></svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          )}
        </button>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-xs">Online</span>
        </div>
      </div>
    </div>
  );
};



export default ChatHeader;
