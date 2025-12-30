import React, { useState } from 'react';
import ProductCatalogUpload from './ProductCatalogUpload';
import KnowledgeBaseTraining from './KnowledgeBaseTraining';

const DataTraining: React.FC = () => {
  const [tab, setTab] = useState<'catalog' | 'kb'>('catalog');

  return (
    <div className="bg-white border rounded-lg shadow">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Data Training</h2>
        <p className="text-sm text-gray-500">Upload your product catalog and knowledge base.</p>
        <div className="mt-4 flex items-center gap-2">
          <button
            className={`px-3 py-1.5 rounded-md text-sm ${tab === 'catalog' ? 'bg-[#EFE6D966] text-[#008081]' : 'text-gray-700 hover:bg-gray-100'}`}
            onClick={() => setTab('catalog')}
          >
            Product Catalog
          </button>
          <button
            className={`px-3 py-1.5 rounded-md text-sm ${tab === 'kb' ? 'bg-[#EFE6D966] text-[#008081]' : 'text-gray-700 hover:bg-gray-100'}`}
            onClick={() => setTab('kb')}
          >
            Knowledge Base
          </button>
        </div>
      </div>
      <div className="p-4">
        {tab === 'catalog' ? (
          <ProductCatalogUpload variant="dashboard" showBackButton={false} />
        ) : (
          <KnowledgeBaseTraining />
        )}
      </div>
    </div>
  );
};

export default DataTraining;
