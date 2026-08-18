import type { Prompt, Category } from '../types';
import { CATEGORIES } from '../types';

export const exportPrompts = (prompts: Prompt[]): void => {
  const dataStr = JSON.stringify(prompts, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const date = new Date().toISOString().split('T')[0];
  const filename = `prompts-export-${date}.json`;
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  
  document.body.appendChild(link);
  link.click();
  
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importPrompts = (file: File): Promise<Prompt[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const result = event.target?.result;
        if (typeof result !== 'string') {
          throw new Error('Failed to read file contents');
        }
        
        const parsed = JSON.parse(result);
        const dataArray = Array.isArray(parsed) ? parsed : [parsed];
        
        const validPrompts: Prompt[] = dataArray.map((item: any, index: number) => {
          if (!item.title) throw new Error(`Missing title at index ${index}`);
          if (!item.content) throw new Error(`Missing content at index ${index}`);
          if (!item.category) throw new Error(`Missing category at index ${index}`);
          if (!CATEGORIES.includes(item.category as Category)) {
            throw new Error(`Invalid category "${item.category}" at index ${index}`);
          }
          
          const now = new Date().toISOString();
          
          return {
            ...item,
            id: item.id || crypto.randomUUID(),
            title: item.title,
            content: item.content,
            category: item.category as Category,
            tags: Array.isArray(item.tags) ? item.tags : [],
            description: item.description || '',
            isFavorite: Boolean(item.isFavorite),
            isPinned: Boolean(item.isPinned),
            order: typeof item.order === 'number' ? item.order : 0,
            createdAt: item.createdAt || now,
            updatedAt: item.updatedAt || now,
          };
        });
        
        resolve(validPrompts);
      } catch (error) {
        if (error instanceof Error) {
          reject(new Error(`Import failed: ${error.message}`));
        } else {
          reject(new Error('Import failed due to an unknown error'));
        }
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Error reading the file'));
    };
    
    reader.readAsText(file);
  });
};
