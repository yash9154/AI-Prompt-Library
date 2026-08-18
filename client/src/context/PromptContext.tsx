import { createContext, useReducer, useEffect, useCallback, useState, type ReactNode } from 'react';
import type { Prompt, PromptFormData, PromptAction, PromptContextType } from '../types';
import { getPrompts, savePrompts } from '../services/storage';
import { fetchPrompts, createPrompt as apiCreate, updatePromptApi, deletePromptApi } from '../services/api';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

const PromptContext = createContext<PromptContextType | null>(null);

function promptReducer(state: Prompt[], action: PromptAction): Prompt[] {
  switch (action.type) {
    case 'SET_PROMPTS':
      return action.payload;

    case 'ADD_PROMPT':
      return [...state, action.payload];

    case 'UPDATE_PROMPT':
      return state.map((p) => (p.id === action.payload.id ? action.payload : p));

    case 'DELETE_PROMPT':
      return state.filter((p) => p.id !== action.payload);

    case 'TOGGLE_FAVORITE':
      return state.map((p) =>
        p.id === action.payload
          ? { ...p, isFavorite: !p.isFavorite, updatedAt: new Date().toISOString() }
          : p
      );

    case 'TOGGLE_PIN':
      return state.map((p) =>
        p.id === action.payload
          ? { ...p, isPinned: !p.isPinned, updatedAt: new Date().toISOString() }
          : p
      );

    case 'DUPLICATE_PROMPT': {
      const original = state.find((p) => p.id === action.payload);
      if (!original) return state;
      const now = new Date().toISOString();
      const duplicate: Prompt = {
        ...original,
        id: uuidv4(),
        title: `${original.title} (copy)`,
        createdAt: now,
        updatedAt: now,
        order: state.length,
      };
      return [...state, duplicate];
    }

    case 'REORDER':
      return action.payload;

    case 'IMPORT_PROMPTS': {
      const existingIds = new Set(state.map((p) => p.id));
      const newPrompts = action.payload.filter((p) => !existingIds.has(p.id));
      return [...state, ...newPrompts];
    }

    default:
      return state;
  }
}

export function PromptProvider({ children }: { children: ReactNode }) {
  const [prompts, dispatch] = useReducer(promptReducer, [], () => getPrompts());
  const [isLoading, setIsLoading] = useState(false);

  // Persist to LocalStorage on every state change
  useEffect(() => {
    savePrompts(prompts);
  }, [prompts]);

  // Background sync from API on mount
  useEffect(() => {
    setIsLoading(true);
    fetchPrompts()
      .then((serverPrompts) => {
        if (serverPrompts && serverPrompts.length > 0) {
          // Merge: server is secondary, local is primary
          const localIds = new Set(getPrompts().map((p) => p.id));
          const newFromServer = serverPrompts.filter((p) => !localIds.has(p.id));
          if (newFromServer.length > 0) {
            dispatch({ type: 'IMPORT_PROMPTS', payload: newFromServer });
          }
        }
      })
      .catch(() => {
        // Silently fail — LocalStorage is the primary source
      })
      .finally(() => setIsLoading(false));
  }, []);

  const addPrompt = useCallback((data: PromptFormData) => {
    const now = new Date().toISOString();
    const newPrompt: Prompt = {
      ...data,
      id: uuidv4(),
      isFavorite: false,
      isPinned: false,
      order: 0,
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: 'ADD_PROMPT', payload: newPrompt });
    toast.success('Prompt created successfully!');

    // Fire and forget API call
    apiCreate(newPrompt).catch(() => {
      toast.error('Failed to sync with server');
    });
  }, []);

  const updatePrompt = useCallback((id: string, data: PromptFormData) => {
    const now = new Date().toISOString();
    const currentPrompts = getPrompts();
    const existing = currentPrompts.find((p) => p.id === id);
    if (!existing) return;

    const updated: Prompt = {
      ...existing,
      ...data,
      updatedAt: now,
    };
    dispatch({ type: 'UPDATE_PROMPT', payload: updated });
    toast.success('Prompt updated successfully!');

    updatePromptApi(id, updated).catch(() => {
      toast.error('Failed to sync with server');
    });
  }, []);

  const deletePrompt = useCallback((id: string) => {
    dispatch({ type: 'DELETE_PROMPT', payload: id });
    toast.success('Prompt deleted successfully!');

    deletePromptApi(id).catch(() => {
      toast.error('Failed to sync with server');
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: id });

    const currentPrompts = getPrompts();
    const prompt = currentPrompts.find((p) => p.id === id);
    if (prompt) {
      updatePromptApi(id, { isFavorite: !prompt.isFavorite }).catch(() => {
        toast.error('Failed to sync with server');
      });
    }
  }, []);

  const togglePin = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_PIN', payload: id });

    const currentPrompts = getPrompts();
    const prompt = currentPrompts.find((p) => p.id === id);
    if (prompt) {
      updatePromptApi(id, { isPinned: !prompt.isPinned }).catch(() => {
        toast.error('Failed to sync with server');
      });
    }
  }, []);

  const duplicatePrompt = useCallback((id: string) => {
    dispatch({ type: 'DUPLICATE_PROMPT', payload: id });
    toast.success('Prompt duplicated!');
  }, []);

  const reorderPrompts = useCallback((reordered: Prompt[]) => {
    dispatch({ type: 'REORDER', payload: reordered });
  }, []);

  const importPromptsAction = useCallback((imported: Prompt[]) => {
    dispatch({ type: 'IMPORT_PROMPTS', payload: imported });
    toast.success(`Imported ${imported.length} prompt(s)!`);
  }, []);

  return (
    <PromptContext.Provider
      value={{
        prompts,
        dispatch,
        addPrompt,
        updatePrompt,
        deletePrompt,
        toggleFavorite,
        togglePin,
        duplicatePrompt,
        reorderPrompts,
        importPrompts: importPromptsAction,
        isLoading,
      }}
    >
      {children}
    </PromptContext.Provider>
  );
}

export default PromptContext;
