export type Category =
  | 'Coding'
  | 'Marketing'
  | 'Content Writing'
  | 'Email'
  | 'Resume'
  | 'SQL'
  | 'Design'
  | 'Social Media'
  | 'Productivity'
  | 'Others';

export const CATEGORIES: Category[] = [
  'Coding', 'Marketing', 'Content Writing', 'Email', 'Resume',
  'SQL', 'Design', 'Social Media', 'Productivity', 'Others'
];

export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: Category;
  tags: string[];
  description: string;
  isFavorite: boolean;
  isPinned: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type SortOption = 'newest' | 'oldest' | 'a-z' | 'z-a';

export interface PromptFormData {
  title: string;
  content: string;
  category: Category;
  tags: string[];
  description: string;
}

export type PromptAction =
  | { type: 'SET_PROMPTS'; payload: Prompt[] }
  | { type: 'ADD_PROMPT'; payload: Prompt }
  | { type: 'UPDATE_PROMPT'; payload: Prompt }
  | { type: 'DELETE_PROMPT'; payload: string }
  | { type: 'TOGGLE_FAVORITE'; payload: string }
  | { type: 'TOGGLE_PIN'; payload: string }
  | { type: 'DUPLICATE_PROMPT'; payload: string }
  | { type: 'REORDER'; payload: Prompt[] }
  | { type: 'IMPORT_PROMPTS'; payload: Prompt[] };

export interface PromptContextType {
  prompts: Prompt[];
  dispatch: React.Dispatch<PromptAction>;
  addPrompt: (data: PromptFormData) => void;
  updatePrompt: (id: string, data: PromptFormData) => void;
  deletePrompt: (id: string) => void;
  toggleFavorite: (id: string) => void;
  togglePin: (id: string) => void;
  duplicatePrompt: (id: string) => void;
  reorderPrompts: (prompts: Prompt[]) => void;
  importPrompts: (prompts: Prompt[]) => void;
  isLoading: boolean;
}
