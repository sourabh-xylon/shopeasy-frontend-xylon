import React, { useState } from 'react';
import { FormContent, FormResponse, FormField } from '../types';
import { validateEmail, validatePhone } from '../utils';

interface FormComponentProps {
  content: FormContent;
  onResponse: (response: FormResponse) => void;
}

const FormComponent: React.FC<FormComponentProps> = ({ content, onResponse }) => {
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleFieldChange = (fieldId: string, value: string) => {
    if (hasSubmitted) return;

    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));

    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors(prev => ({
        ...prev,
        [fieldId]: ''
      }));
    }
  };

  const validateField = (field: FormField, value: string): string => {
    if (field.required && !value.trim()) {
      return `${field.label} is required`;
    }

    if (value.trim()) {
      // Type-specific validation
      if (field.type === 'email' && !validateEmail(value)) {
        return 'Please enter a valid email address';
      }

      if (field.type === 'phone' && !validatePhone(value)) {
        return 'Please enter a valid phone number';
      }

      // Length validation
      if (field.validation?.minLength && value.length < field.validation.minLength) {
        return `Minimum ${field.validation.minLength} characters required`;
      }

      if (field.validation?.maxLength && value.length > field.validation.maxLength) {
        return `Maximum ${field.validation.maxLength} characters allowed`;
      }

      // Number validation
      if (field.type === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          return 'Please enter a valid number';
        }
        if (field.validation?.min !== undefined && numValue < field.validation.min) {
          return `Minimum value is ${field.validation.min}`;
        }
        if (field.validation?.max !== undefined && numValue > field.validation.max) {
          return `Maximum value is ${field.validation.max}`;
        }
      }

      // Pattern validation
      if (field.validation?.pattern) {
        const regex = new RegExp(field.validation.pattern);
        if (!regex.test(value)) {
          return 'Please enter a valid format';
        }
      }
    }

    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasSubmitted) return;

    const newErrors: { [key: string]: string } = {};
    
    // Validate all fields
    content.fields.forEach(field => {
      const value = formData[field.id] || '';
      const error = validateField(field, value);
      if (error) {
        newErrors[field.id] = error;
      }
    });

    setErrors(newErrors);

    // If no errors, submit the form
    if (Object.keys(newErrors).length === 0) {
      setHasSubmitted(true);
      onResponse({
        formId: content.formId,
        fields: formData
      });
    }
  };

  const renderField = (field: FormField) => {
    const value = formData[field.id] || '';
    const error = errors[field.id];

    const baseInputClass = `w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
      error ? 'border-red-300' : 'border-gray-300'
    } ${hasSubmitted ? 'bg-gray-50 cursor-not-allowed' : ''}`;

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            disabled={hasSubmitted}
            className={`${baseInputClass} resize-none`}
            rows={3}
          />
        );

      case 'select':
        return (
          <select
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            disabled={hasSubmitted}
            className={baseInputClass}
          >
            <option value="">Select an option</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      default:
        return (
          <input
            type={field.type}
            id={field.id}
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            disabled={hasSubmitted}
            className={baseInputClass}
          />
        );
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm max-w-md">
      {/* Form Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {content.title}
        </h3>
        {content.description && (
          <p className="text-sm text-gray-600">{content.description}</p>
        )}
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {content.fields.map((field) => (
          <div key={field.id}>
            <label
              htmlFor={field.id}
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {renderField(field)}
            
            {errors[field.id] && (
              <p className="mt-1 text-sm text-red-600">{errors[field.id]}</p>
            )}
          </div>
        ))}

        {/* Submit Button */}
        {!hasSubmitted && (
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
          >
            Submit
          </button>
        )}
      </form>

      {/* Success Message */}
      {hasSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-green-700 font-medium">
              Form submitted successfully!
            </span>
          </div>
          <div className="mt-2 text-xs text-green-600">
            Thank you for providing your information.
          </div>
        </div>
      )}
    </div>
  );
};

export default FormComponent;
