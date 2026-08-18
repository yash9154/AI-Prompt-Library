import { useContext } from 'react';
import PromptContext from '../context/PromptContext';
import type { PromptContextType } from '../types';

export function usePrompts(): PromptContextType {
  const context = useContext(PromptContext);
  if (!context) {
    throw new Error('usePrompts must be used within a PromptProvider');
  }
  return context;
}
