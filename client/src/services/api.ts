import axios from 'axios';
import type { Prompt } from '../types';

const api = axios.create({
  // In production on Vercel we use the same origin, so a relative API path is preferred.
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

export const fetchPrompts = async (params?: { category?: string; favorite?: string; search?: string }): Promise<Prompt[]> => {
  try {
    const response = await api.get('/prompts', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching prompts:', error);
    throw error;
  }
};

export const createPrompt = async (data: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'>): Promise<Prompt> => {
  try {
    const response = await api.post('/prompts', data);
    return response.data;
  } catch (error) {
    console.error('Error creating prompt:', error);
    throw error;
  }
};

export const updatePromptApi = async (id: string, data: Partial<Prompt>): Promise<Prompt> => {
  try {
    const response = await api.put(`/prompts/${id}`, data);
    return response.data;
  } catch (error) {
    console.error('Error updating prompt:', error);
    throw error;
  }
};

export const deletePromptApi = async (id: string): Promise<void> => {
  try {
    await api.delete(`/prompts/${id}`);
  } catch (error) {
    console.error('Error deleting prompt:', error);
    throw error;
  }
};
