import type { PromptFormData, Category } from '../types';
import { CATEGORIES } from '../types';

export const validatePromptForm = (data: PromptFormData): Record<string, string> => {
  const errors: Record<string, string> = {};

  if (!data.title || data.title.trim() === '') {
    errors.title = 'Title is required';
  } else if (data.title.length > 100) {
    errors.title = 'Title must be 100 characters or less';
  }

  if (!data.content || data.content.trim() === '') {
    errors.content = 'Content is required';
  } else if (data.content.length > 5000) {
    errors.content = 'Content must be 5000 characters or less';
  }

  if (!data.category) {
    errors.category = 'Category is required';
  } else if (!CATEGORIES.includes(data.category as Category)) {
    errors.category = 'Invalid category';
  }

  if (data.description && data.description.length > 500) {
    errors.description = 'Description must be 500 characters or less';
  }

  return errors;
};
