import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, Clock } from 'lucide-react';
import { useTenantId } from '../hooks/useTenantId';




interface ProductCatalogHistoryItem {
  filename: string;
  file_size: string;
  records: string;
  status: string;
  uploaded_by: string; 
  uploaded_at: string;
}




interface ProductCatalogUploadProps {
  variant?: string;
  showBackButton?: boolean;
}


// Helper function to extract name from email
const extractNameFromEmail = (email: string): string => {
  if (!email || email === "Unknown User") return "Unknown User";
  const namePart = email.split('@')[0];
  return namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[._-]/g, ' ');
};




const ProductCatalogUpload: React.FC<ProductCatalogUploadProps> = ({ 
  variant = 'default', 
  showBackButton = true 
}) => {
  const [uploadHistory, setUploadHistory] = useState<ProductCatalogHistoryItem[]>([]);
  const [uploading, setUploading] = useState<string[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);




  const tenantId = useTenantId();




  useEffect(() => {
    if (tenantId) {
      fetchUploadHistory();
    }
  }, [tenantId]);




  const fetchUploadHistory = async () => {
    if (!tenantId) return;




    setHistoryLoading(true);
    try {
      const response = await fetch(`https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/onboard/product_catalog_history/${tenantId}`);
      if (response.ok) {
        const data = await response.json();
        setUploadHistory(data || []);
      }
    } catch (error) {
      console.error('Error fetching product catalog history:', error);
    } finally {
      setHistoryLoading(false);
    }
  };




  const validateFile = (file: File): string | null => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return 'Only CSV files are allowed for product catalog upload.';
    }




    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return `File size too large. Maximum size is 10MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`;
    }




    return null;
  };




  const handleFileUpload = async (files: FileList) => {
    if (!tenantId) {
      alert('No tenant ID available. Please try refreshing the page.');
      return;
    }




    const file = files[0];
    if (!file) return;




    const validationError = validateFile(file);
    if (validationError) {
      alert(validationError);
      return;
    }




    const fileName = file.name;
    setUploading(prev => [...prev, fileName]);




    const formData = new FormData();
    formData.append('tenant_id', tenantId);
    formData.append('file', file);
    formData.append('uploaded_by', localStorage.getItem('userEmail') || 'Unknown User');




    try {
      const response = await fetch('https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/onboard/upload_product_catalog', {
        method: 'POST',
        body: formData,
      });




      if (response.ok) {
        const result = await response.json();
        console.log(`${fileName} uploaded successfully! ${result.records_processed} records processed.`);
        setTimeout(() => fetchUploadHistory(), 1000);
      } else {
        const error = await response.json();
        alert(`Upload failed: ${error.detail}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(prev => prev.filter(name => name !== fileName));
    }
  };




  const FileUploadZone: React.FC = () => {
    const [dragActive, setDragActive] = useState(false);




    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };




    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files);
      }
    };




    return (
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <Upload className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Click to upload your product catalog
          </p>
          <p className="text-sm text-gray-500 mb-4">
            CSV files up to 10MB
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            className="hidden"
            id="product-catalog-upload"
          />
          <label
            htmlFor="product-catalog-upload"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md cursor-pointer transition-colors"
          >
            Choose CSV File
          </label>
        </div>
      </div>
    );
  };




  if (!tenantId) {
    return (
      <div className="text-center py-8">
        <Clock className="w-8 h-8 text-gray-300 mx-auto mb-4 animate-spin" />
        <p className="text-gray-500">Loading tenant information...</p>
      </div>
    );
  }




  return (
    <div className="space-y-6">
      {/* Header - only show if not dashboard variant */}
      {variant !== 'dashboard' && (
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Product Catalog</h1>
          <p className="text-gray-600">
            Upload your product information so your product expert can provide accurate recommendations
          </p>
        </div>
      )}




      {/* Upload Zone */}
      <FileUploadZone />




      {/* Currently Uploading */}
      {uploading.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-700">Currently Uploading</h3>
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
      )}




      {/* Upload History */}
      <div className="bg-white border rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Product Catalog Upload History
              </h2>
              <p className="text-sm text-gray-600">
                Track all product catalog files uploaded to train your AI Product Expert
              </p>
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




        <div className="p-6">
          {historyLoading ? (
            <div className="text-center py-12">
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
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="font-medium">{item.file_size}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="font-medium">{item.records}</span>
                      </span>
                      <span>Uploaded by {extractNameFromEmail(item.uploaded_by)}</span>
                      <span>{item.uploaded_at}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-blue-600">Processed</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-500 mb-2">No product catalogs uploaded yet</p>
              <p className="text-sm text-gray-400">Upload your first catalog to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};




export default ProductCatalogUpload;
