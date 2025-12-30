import React, { useEffect, useRef, useState } from 'react'

export default function UserPreview(){
  const chatMessagesRef = useRef<HTMLDivElement | null>(null);
  const activeComponentRef = useRef<HTMLDivElement | null>(null);
  const [recommendationsAvailable, setRecommendationsAvailable] = useState(false);

  useEffect(() => {
    // placeholder: initialize session and start leadgen/quiz flow
    // We'll port more logic here iteratively
    console.log('UserPreview mounted');
  }, []);

  return (
    <div className="w-full flex justify-center">
      <div className="relative bg-white rounded-xl shadow p-4" style={{ width: '70vh', height: '80vh' }}>
        <div className="chat-messages h-full overflow-auto" ref={chatMessagesRef}></div>
        <div className="active-component mt-4" ref={activeComponentRef}></div>
        <div className="absolute left-4 right-4 bottom-4 flex gap-2">
          <input className="flex-1 h-12 p-2 border rounded-md" placeholder="Ask product questions" disabled={!recommendationsAvailable} />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md" disabled={!recommendationsAvailable}>Send</button>
        </div>
      </div>
    </div>
  )
}
