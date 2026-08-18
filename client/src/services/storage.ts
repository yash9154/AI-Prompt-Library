import type { Prompt } from '../types';

const PROMPTS_KEY = 'ai-prompt-library-prompts';
const THEME_KEY = 'ai-prompt-library-theme';

export const getPrompts = (): Prompt[] => {
  try {
    const stored = localStorage.getItem(PROMPTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to parse prompts from storage', error);
  }
  return [];
};

export const savePrompts = (prompts: Prompt[]): void => {
  try {
    localStorage.setItem(PROMPTS_KEY, JSON.stringify(prompts));
  } catch (error) {
    console.error('Failed to save prompts to storage', error);
  }
};

export const getTheme = (): 'light' | 'dark' => {
  const theme = localStorage.getItem(THEME_KEY);
  return theme === 'dark' ? 'dark' : 'light';
};

export const saveTheme = (theme: 'light' | 'dark'): void => {
  localStorage.setItem(THEME_KEY, theme);
};
