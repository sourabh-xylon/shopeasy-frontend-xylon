import React from 'react';
import { TextContent } from '../types';

interface TextMessageProps {
  content: TextContent;
}

const TextMessage: React.FC<TextMessageProps> = ({ content }) => {
  // Handle empty or loading states
  if (!content || content.text === undefined || content.text === null) {
    return <div className="text-gray-400 italic">No message content</div>;
  }

  const raw = content.text as any;
  const safeText: string = typeof raw === 'string' ? raw : (() => {
    try {
      return JSON.stringify(raw);
    } catch {
      return String(raw);
    }
  })();

  // Format text with line breaks
  const formatText = (text: string) => {
    const parts = text.split('\n');
    return parts.map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < parts.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div className="text-sm leading-relaxed">
      {formatText(safeText)}
    </div>
  );
};

export default TextMessage;
