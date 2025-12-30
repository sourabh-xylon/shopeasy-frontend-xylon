import React, { useState, useEffect } from 'react';

const PreviewChat: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const conversation = [
    { role: 'ai', text: "Hi! I'm Reva 👋 What's your main skin concern?" },
    { role: 'user', text: "I have sensitive skin that gets irritated easily" },
    { role: 'ai', text: "I'll find you gentle products perfect for sensitive skin. Do you also experience redness?" },
    { role: 'user', text: "Yes, mostly on my cheeks" },
    { role: 'ai', text: "Perfect, I know just what you need! Here are some gentle, calming products:" }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % conversation.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-[400px] flex flex-col rounded-xl overflow-hidden">
      {/* Chat Header */}
      <div className="bg-[#4d7c0f] text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg font-semibold">
            R
          </div>
          <div>
            <h3 className="font-bold">Ask Reva</h3>
            <p className="text-xs text-white/80">AI Expert</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          <span className="text-xs text-white/90">Online</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 bg-gray-50 p-4 overflow-y-auto space-y-4">
        {conversation.slice(0, currentIndex + 1).map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start gap-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {msg.role === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4d7c0f] to-[#3f6212] flex items-center justify-center text-white font-medium">
                  R
                </div>
              )}
              <div className={`p-3 rounded-lg text-sm ${
                msg.role === 'ai' 
                  ? 'bg-white shadow-sm border border-gray-100' 
                  : 'bg-[#4d7c0f] text-white'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PreviewChat;
