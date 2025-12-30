import React, { useState, useRef } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { nextStep } from '../../store/onboardingSlice';
import { useNavigate } from 'react-router-dom';
import { useTenantId } from '../../hooks/useTenantId';



interface KnowledgeBaseUploadProps {
  variant?: 'onboarding' | 'dashboard';
  onSuccess?: () => void;
  showBackButton?: boolean;
  showSkipButton?: boolean;
}



const KnowledgeBaseUpload: React.FC<KnowledgeBaseUploadProps> = ({
  variant = 'onboarding',
  onSuccess,
  showBackButton = true,
  showSkipButton = true,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const tenantId = useTenantId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);



  const handleFileSelect = (files: FileList) => {
    const validFiles: File[] = [];
    const allowedTypes = [
      'application/pdf',
      'text/csv'
    ];
    const maxSize = 100 * 1024 * 1024; // 100MB per file
    const currentCount = uploadedFiles.length;



    Array.from(files).forEach(file => {
      if (uploadedFiles.length + validFiles.length >= 4) {
        return; // limit to 4 files total
      }
      if (!allowedTypes.includes(file.type)) {
        alert(`File \"${file.name}\" is not supported. Please upload PDF or CSV files.`);
        return;
      }
      if (file.size > maxSize) {
        alert(`File \"${file.name}\" is too large. Maximum size is 100MB per file.`);
        return;
      }
      validFiles.push(file);
    });
    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
    }
    if (currentCount + validFiles.length >= 4) {
      alert('Maximum of 4 documents uploaded.');
    }
  };



  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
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
    
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  };



  const handleChooseFiles = () => {
    fileInputRef.current?.click();
  };



  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };



  const handleUploadDocuments = async () => {
    if (uploadedFiles.length === 0) return;
    
    if (!tenantId) {
      setError('Tenant ID not found. Please ensure you have completed the brand setup step.');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      for (const file of uploadedFiles) {
        const formData = new FormData();
        formData.append('tenant_id', tenantId);
        formData.append('file', file);
        formData.append('agent_name', 'Knowledge Base');
        formData.append('uploaded_by', localStorage.getItem('userEmail') || 'Unknown User');
        
        const response = await fetch('https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/chat/upload_knowledge', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Upload failed');
        }
      }
      
      // Success behavior
      if (variant === 'onboarding') {
        dispatch(nextStep());
        navigate('/onboarding/step-8');
      } else {
        onSuccess?.();
      }
    } catch (err: any) {
      console.error('Failed to upload documents:', err);
      setError(err.message || 'Failed to upload documents. Please try again.');
    } finally {
      setLoading(false);
    }
  };



  const handleContinue = () => {
    if (uploadedFiles.length > 0) {
      handleUploadDocuments();
    } else if (variant === 'onboarding') {
      dispatch(nextStep());
      navigate('/onboarding/step-8');
    }
  };



  const handleSkip = () => {
    if (variant === 'onboarding') {
      dispatch(nextStep());
      navigate('/onboarding/step-8');
    }
  };



  const handleBack = () => {
    if (variant === 'onboarding') {
      navigate('/onboarding/step-6');
    }
  };



  const getFileTypeIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (extension === 'pdf') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#EF4444" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <polyline points="14,2 14,8 20,8" fill="#EF4444" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    }
    
    if (extension === 'csv') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#10B981" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <polyline points="14,2 14,8 20,8" fill="#10B981" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M8 13h8M8 17h8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      );
    }
    
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#6B7280" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="14,2 14,8 20,8" fill="#6B7280" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  };



  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header Section */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Knowledge Base</h2>
        <p className="text-lg text-gray-600">Upload supporting documents to help your AI assistant.</p>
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



      {/* Upload Section */}
      <div>
        
        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-all bg-gray-50 ${
            isDragOver
              ? 'border-shoptimism-olive bg-green-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="space-y-4">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="14,2 14,8 20,8" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="18" x2="12" y2="12" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="9" y1="15" x2="15" y2="15" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drag & drop documents here or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supported formats: PDF, CSV (Max 100MB each, up to 4 files)
              </p>
              <button
                onClick={handleChooseFiles}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Choose Files
              </button>
            </div>
          </div>
        </div>



        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.csv"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />



        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Uploaded Documents ({uploadedFiles.length})</h4>
            <div className="space-y-2">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">{getFileTypeIcon(file.name)}</div>
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFile(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove file"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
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
        <div className="flex gap-3 ml-auto">
          {showSkipButton && (
            <button
              onClick={handleSkip}
              className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Skip for now
            </button>
          )}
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



export default KnowledgeBaseUpload;
