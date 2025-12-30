import React, { useState } from 'react';
import { QuizContent, QuizResponse } from '../types';

interface QuizComponentProps {
  content: QuizContent;
  onResponse: (response: QuizResponse) => void;
}

const QuizComponent: React.FC<QuizComponentProps> = ({ content, onResponse }) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [hasResponded, setHasResponded] = useState(false);

  const handleOptionSelect = (optionValue: string) => {
    if (hasResponded) return;

    if (content.allowMultiple) {
      setSelectedOptions(prev => 
        prev.includes(optionValue)
          ? prev.filter(val => val !== optionValue)
          : [...prev, optionValue]
      );
    } else {
      setSelectedOptions([optionValue]);
    }
  };

  const handleSubmit = () => {
    if (selectedOptions.length === 0 || hasResponded) return;

    setHasResponded(true);
    onResponse({
      questionId: content.questionId,
      selectedOptions
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm max-w-md">
      {/* Question */}
      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2">{content.question}</h4>
        {content.allowMultiple && (
          <p className="text-xs text-gray-500">You can select multiple options</p>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2 mb-4">
        {content.options.map((option) => {
          const isSelected = selectedOptions.includes(option.value);
          
          return (
            <button
              key={option.id}
              onClick={() => handleOptionSelect(option.value)}
              disabled={hasResponded}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              } ${
                hasResponded ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{option.text}</span>
                {isSelected && (
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Submit Button */}
      {!hasResponded && (
        <button
          onClick={handleSubmit}
          disabled={selectedOptions.length === 0}
          className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
            selectedOptions.length > 0
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          Submit Answer
        </button>
      )}

      {/* Response Confirmation */}
      {hasResponded && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-green-700 font-medium">Answer submitted!</span>
          </div>
          <div className="mt-1 text-xs text-green-600">
            Selected: {selectedOptions.map(val => 
              content.options.find(opt => opt.value === val)?.text
            ).join(', ')}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizComponent;
