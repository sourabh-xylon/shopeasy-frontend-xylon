import React, { useState, useRef } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';
import { useFileUpload } from '../../hooks/useApi';
import { useTenantId } from '../../hooks/useTenantId';


interface ProductCatalogUploadProps {
  variant?: 'onboarding' | 'dashboard';
  onSuccess?: () => void;
  showBackButton?: boolean;
}


const ProductCatalogUpload: React.FC<ProductCatalogUploadProps> = ({
  variant = 'onboarding',
  onSuccess,
  showBackButton = true,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const tenantId = useTenantId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadProductCatalog, loading, error, reset } = useFileUpload();
  
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);


  const handleFileSelect = (file: File) => {
    // Validate file type and size (CSV only now, up to 100MB)
    const allowedTypes = ['text/csv', 'application/vnd.ms-excel']; // some browsers may use older excel mime for csv
    const maxSize = 100 * 1024 * 1024; // 100MB


    if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a CSV file (.csv).');
      return;
    }


    if (file.size > maxSize) {
      alert('File size must be less than 100MB.');
      return;
    }


    setUploadedFile(file);
  };


  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };


  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  };


  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  };


  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };


  const handleChooseFiles = () => {
    fileInputRef.current?.click();
  };


  const handleUploadCatalog = async () => {
    if (!uploadedFile) return;
    
    if (!tenantId) {
      console.error('Tenant ID not found. Please ensure you have completed the brand setup step.');
      return;
    }
    
    try {
      // Create FormData with both file and tenant_id
      const formData = new FormData();
      formData.append('file', uploadedFile);
      formData.append('tenant_id', tenantId);
      formData.append('uploaded_by', localStorage.getItem('userEmail') || 'Unknown User');
      
      await uploadProductCatalog(formData, tenantId);
      // Success behavior
      if (variant === 'onboarding') {
        dispatch(nextStep());
        navigate('/onboarding/step-7');
      } else {
        onSuccess?.();
      }
    } catch (error) {
      console.error('Failed to upload catalog:', error);
      // Error is handled by the hook and displayed in the UI
    }
  };


  const handleContinue = () => {
    if (uploadedFile) {
      handleUploadCatalog();
    } else if (variant === 'onboarding') {
      dispatch(nextStep());
      navigate('/onboarding/step-7');
    }
  };


  // Skip removed per requirements


  const handleBack = () => {
    if (variant === 'onboarding') {
      navigate('/onboarding/step-5');
    }
  };


  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header Section */}
      <div className="text-center">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="14,2 14,8 20,8" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="16" y1="13" x2="8" y2="13" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="16" y1="17" x2="8" y2="17" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="10,9 9,9 8,9" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>


      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="text-red-400">⚠️</div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}
  <h2 className="text-3xl font-bold text-gray-900 mb-4">Upload Your Product Catalog</h2>
  {/* Additional subtitle lines removed per requirements */}
      </div>


  {/* Upload Section */}
  <div>
        
        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-all ${
            isDragOver
              ? 'border-shoptimism-olive bg-green-50'
              : uploadedFile
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {uploadedFile ? (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900">{uploadedFile.name}</p>
                <p className="text-sm text-gray-500">
                  {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={handleChooseFiles}
                className="text-shoptimism-olive hover:text-green-700 font-medium"
              >
                Choose a different file
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="14,2 14,8 20,8" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Drag & drop your product catalog here or click to browse
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Supported format: CSV (Max 100MB)
                </p>
                <button
                  onClick={handleChooseFiles}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Choose Files
                </button>
              </div>
            </div>
          )}
        </div>


        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>


      {/* Form Actions */}
      <div className="flex justify-between">
        {showBackButton && (
          <button
            onClick={handleBack}
            className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Back
          </button>
        )}
        <div className="ml-auto">
          <button
            onClick={handleContinue}
            disabled={loading}
            className={`px-8 py-3 rounded-lg font-medium transition-colors ${
              loading
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-shoptimism-olive text-white hover:bg-green-700'
            }`}
          >
            {loading ? 'Uploading...' : variant === 'onboarding' ? 'Continue' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};


export default ProductCatalogUpload;
