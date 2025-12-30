// Main chat components exports
import ChatWindow from './ChatWindow';
export { default as ChatInput } from './ChatInput';
export { default as MessageBubble } from './MessageBubble';

// Re-export ChatWindow as both named and default
export { ChatWindow };
export default ChatWindow;

// Chat sub-components
export { default as TextMessage } from './components/TextMessage';
export { default as QuizComponent } from './components/QuizComponent';
export { default as ProductCard } from './components/ProductCard';
export { default as FormComponent } from './components/FormComponent';

// Types and utilities
export * from './types';
