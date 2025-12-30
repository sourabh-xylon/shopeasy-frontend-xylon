import React from 'react';
import SimpleChat from '../components/chat/SimpleChat';


const Simulate: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-gray-50 overflow-hidden">
      {/* Compact Header */}
      <div className="px-4 md:px-6 py-3 bg-gray-50 flex-shrink-0 border-b">
        <div>
          <h1 className="text-lg md:text-xl font-bold text-gray-900">Simulate</h1>
          <p className="text-xs md:text-sm text-gray-600">Try the assistant with your configured profile and data.</p>
        </div>
      </div>
      
      {/* Full Height Chat Container */}
      <div className="flex-1 p-2 md:p-4 overflow-hidden">
        <div className="h-full bg-white rounded-lg border shadow-sm overflow-hidden">
          <SimpleChat />
        </div>
      </div>
    </div>
  );
};


export default Simulate;
