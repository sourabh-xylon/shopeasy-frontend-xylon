import React from 'react';

const GoLive: React.FC = () => {
  return (
    <div className="p-4">
      <div className="bg-white border rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold">Go Live</h2>
        <p className="text-sm text-gray-500 mt-1">Configure and publish your assistant to your website or channels.</p>
        <ul className="list-disc list-inside mt-4 text-gray-700 space-y-1">
          <li>Review branding and knowledge base</li>
          <li>Generate embed snippet</li>
          <li>Test on staging, then publish</li>
        </ul>
      </div>
    </div>
  );
};

export default GoLive;
