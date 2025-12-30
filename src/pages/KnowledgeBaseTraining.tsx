import React, { useState, useEffect } from 'react';
import { Upload, FileText, MessageCircle, Wrench, File, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { useTenantId } from '../hooks/useTenantId';




interface UploadHistoryItem {
  filename: string;
  table_name: string;
  agent_name: string;
  file_size: string;
  pages: string;
  status: string;
  uploaded_by: string;
  uploaded_at: string;
  category: string;
}





const extractNameFromEmail = (email: string): string => {
  if (!email || email === "Unknown User") return "Unknown User";
  const namePart = email.split('@')[0];
  return namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[._-]/g, ' ');
};




const KnowledgeBaseTraining: React.FC = () => {
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryItem[]>([]);
  const [uploading, setUploading] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);




  const tenantId = useTenantId();




  const categories = [
    {
      id: 'faq',
      name: 'FAQ Documents',
      description: 'Frequently asked questions and their answers',
      icon: <MessageCircle className="w-5 h-5" />,
      examples: ['Product FAQ documents', 'Product usage guides', 'Troubleshooting documents']
    },
    {
      id: 'customer-service',
      name: 'Customer Service Scripts',
      description: 'Scripts and responses for customer interactions',
      icon: <MessageCircle className="w-5 h-5" />,
      examples: ['Email templates', 'Response guidelines', 'Escalation procedures']
    },
    {
      id: 'product Specifications',
      name: 'Product Specifications',
      description: 'Product information and technical specifications',
      icon: <Wrench className="w-5 h-5" />,
      examples: ['Product catalogs', 'Technical specifications', 'Installation guides']
    },
    {
      id: 'policy-management',
      name: 'Policy Management',
      description: 'Terms, conditions, and business policies',
      icon: <File className="w-5 h-5" />,
      examples: ['Terms & Conditions', 'Shipping & Return Policies', 'Refund & Warranty Information']
    }
  ];




  useEffect(() => {
    if (tenantId) {
      fetchUploadHistory();
    }
  }, [tenantId]);




  useEffect(() => {
    const timer = setTimeout(() => {
      if (tenantId && uploadHistory.length === 0) {
        fetchUploadHistory();
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [tenantId, uploadHistory.length]);




  const fetchUploadHistory = async () => {
    if (!tenantId) {
      console.error('No tenant ID available for history fetch');
      return;
    }
    setHistoryLoading(true);
    try {
      const url = `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/chat/upload_history/${tenantId}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setUploadHistory(data || []);
      }
    } catch (error) {
      console.error('Error fetching upload history:', error);
    } finally {
      setHistoryLoading(false);
    }
  };




  const validateFile = (file: File): string | null => {
    const allowedTypes = ['pdf', 'csv'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !allowedTypes.includes(fileExtension)) {
      return `Invalid file type. Only PDF and CSV files are allowed. You uploaded: .${fileExtension || 'unknown'}`;
    }
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return `File size too large. Maximum size is 10MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`;
    }
    return null;
  };




  const handleFileUpload = async (files: FileList, agentName: string) => {
    if (!tenantId) {
      alert('No tenant ID available. Please try refreshing the page.');
      return;
    }
    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      const validationError = validateFile(file);
      if (validationError) {
        alert(validationError);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length === 0) return;




    const fileNames = validFiles.map(f => f.name);
    setUploading(prev => [...prev, ...fileNames]);




    for (const file of validFiles) {
      const formData = new FormData();
      formData.append('tenant_id', tenantId);
      formData.append('file', file);
      formData.append('agent_name', agentName);
      formData.append('uploaded_by', localStorage.getItem('userEmail') || 'Unknown User');




      try {
        setLoading(true);
        const response = await fetch('https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/chat/upload_knowledge', {
          method: 'POST',
          body: formData,
        });
        if (response.ok) {
          await response.json();
          alert(`${file.name} uploaded successfully and is being processed!`);
          setTimeout(() => fetchUploadHistory(), 2000);
        } else {
          const error = await response.json();
          alert(`Upload failed for ${file.name}: ${error.detail}`);
        }
      } catch (error) {
        console.error('Upload error:', error);
        alert(`Upload failed for ${file.name}. Please try again.`);
      } finally {
        setUploading(prev => prev.filter(name => name !== file.name));
        setLoading(false);
      }
    }
  };




  const getCategoryAgent = (categoryId: string) => {
    const agentMap: { [key: string]: string } = {
      'faq': 'FAQ',
      'customer-service': 'Customer Service',
      'product Specifications': 'Product Specifications',
      'policy-management': 'Policy Management'
    };
    return agentMap[categoryId] || categoryId;
  };




  const FileUploadZone: React.FC<{ category: any }> = ({ category }) => {
    const [dragActive, setDragActive] = useState(false);




    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragleave" || e.type === "dragover") {
        setDragActive(e.type !== "dragleave");
      }
    };




    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files, getCategoryAgent(category.id));
      }
    };




    return (
      <div
        className={`border-2 border-dashed rounded-lg p-5 text-center transition-colors ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <Upload className="w-8 h-8 text-gray-400 mb-3" />
          <p className="text-base font-medium text-gray-700 mb-1.5">Drop files here or click to upload</p>
          <p className="text-xs text-gray-500 mb-3">Supported formats: PDF, CSV</p>
          <input
            type="file"
            multiple
            accept=".pdf,.csv"
            onChange={(e) => {
              e.preventDefault();
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files, getCategoryAgent(category.id));
              }
            }}
            className="hidden"
            id={`file-upload-${category.id}`}
          />
          <label
            htmlFor={`file-upload-${category.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md cursor-pointer transition-colors text-sm"
          >
            Choose Files
          </label>
        </div>
      </div>
    );
  };




  const getCategoryBadgeColor = (agentName: string) => {
    const colorMap: { [key: string]: string } = {
      'FAQ': 'bg-blue-100 text-blue-800',
      'Customer Service': 'bg-indigo-100 text-indigo-800',
      'Product Specifications': 'bg-cyan-100 text-cyan-800',
      'Policy Management': 'bg-sky-100 text-sky-800'
    };
    return colorMap[agentName] || 'bg-blue-100 text-blue-800';
  };




  const handleDelete = async (item: UploadHistoryItem) => {
    if (!tenantId) return;
    const confirmMsg = `Delete knowledge for "${item.filename}"? This will remove embeddings and mark history as deleted.`;
    if (!window.confirm(confirmMsg)) return;




    const prev = uploadHistory;
    setUploadHistory(h => h.map(x => x.table_name === item.table_name ? { ...x, status: 'deleting' } : x));




    try {
      const url = `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/chat/delete_knowledge?tenant_id=${encodeURIComponent(tenantId)}&table_name=${encodeURIComponent(item.table_name)}`;
      const res = await fetch(url, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error(`Delete failed: ${res.status}`);
      }
      await fetchUploadHistory();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete. Please try again.');
      setUploadHistory(prev);
    }
  };




  if (!tenantId) {
    return (
      <div className="max-w-6xl mx-auto p-5">
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-spin" />
          <p className="text-gray-500">Loading tenant information...</p>
        </div>
      </div>
    );
  }




  return (
    <div className="max-w-6xl mx-auto p-5">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1.5">Build Your Knowledge Base</h1>
        <p className="text-gray-600">Upload documents by category to help your product expert learn about your products and business</p>
      </div>




      {/* Category Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {categories.map((category) => (
          <div key={category.id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex items-start gap-3 mb-3">
              <div className="text-blue-600">{category.icon}</div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900 mb-0.5">{category.name}</h3>
                <p className="text-xs text-gray-600 mb-2 line-clamp-2">{category.description}</p>
              </div>
            </div>




            <FileUploadZone category={category} />




            <div className="mt-3">
              <h4 className="text-xs font-medium text-gray-700 mb-1.5">Examples:</h4>
              <ul className="text-xs text-gray-600 space-y-1.5 max-h-16 overflow-hidden">
                {category.examples.map((example, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                    {example}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>




      {/* Upload History */}
      <div className="bg-white border rounded-lg shadow-sm">
        <div className="p-5 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Knowledge Base Upload History
              </h2>
              <p className="text-sm text-gray-600">Track all knowledge base documents uploaded to train your AI Product Expert</p>
            </div>
            <button
              onClick={fetchUploadHistory}
              disabled={historyLoading}
              className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-md transition-colors"
            >
              {historyLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>




        <div className="p-5">
          {/* Currently Uploading */}
          {uploading.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Currently Uploading</h3>
              <div className="space-y-3">
                {uploading.map((filename, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-gray-900 truncate">{filename}</p>
                        <Clock className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />
                        <span className="text-sm text-blue-600 flex-shrink-0">Uploading...</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}




          {/* Upload History */}
          {historyLoading ? (
            <div className="text-center py-10">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-spin" />
              <p className="text-gray-500">Loading upload history...</p>
            </div>
          ) : uploadHistory.length > 0 ? (
            <div className="space-y-3">
              {uploadHistory.map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg border border-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-gray-600" />
                  </div>




                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium text-gray-900 truncate">{item.filename}</h4>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryBadgeColor(item.agent_name)} flex-shrink-0`}>
                        {item.agent_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="font-medium">{item.file_size}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="font-medium">{item.pages}</span>
                      </span>
                      <span>Uploaded by {extractNameFromEmail(item.uploaded_by)}</span>
                      <span>{item.uploaded_at}</span>
                    </div>
                  </div>




                  <div className="flex items-center gap-2 flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-blue-600">
                      {item.status === 'deleted' ? 'Deleted' : 'Processed'}
                    </span>
                    {item.status !== 'deleted' && (
                      <button
                        onClick={() => handleDelete(item)}
                        className="ml-2 px-2 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded inline-flex items-center gap-1"
                        title="Delete knowledge"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-500 mb-2">No documents uploaded yet</p>
              <p className="text-sm text-gray-400">Upload your first document to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};




export default KnowledgeBaseTraining;
