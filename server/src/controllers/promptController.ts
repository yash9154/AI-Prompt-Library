import { Request, Response } from 'express';
import { Prompt, CATEGORIES } from '../models/Prompt';

export const createPrompt = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content || !category) {
      res.status(400).json({ message: 'Title, content, and category are required' });
      return;
    }

    if (!(CATEGORIES as readonly string[]).includes(category)) {
      res.status(400).json({ message: `Invalid category. Must be one of: ${CATEGORIES.join(', ')}` });
      return;
    }

    const newPrompt = new Prompt(req.body);
    const savedPrompt = await newPrompt.save();
    res.status(201).json(savedPrompt);
  } catch (error) {
    console.error('Error creating prompt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAllPrompts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, favorite, search } = req.query;
    const query: any = {};

    if (category) {
      query.category = category;
    }

    if (favorite === 'true') {
      query.isFavorite = true;
    }

    if (search && typeof search === 'string') {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const prompts = await Prompt.find(query).sort({ order: 1 });
    res.status(200).json(prompts);
  } catch (error) {
    console.error('Error fetching prompts:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getPromptById = async (req: Request, res: Response): Promise<void> => {
  try {
    const prompt = await Prompt.findById(req.params.id);
    if (!prompt) {
      res.status(404).json({ message: 'Prompt not found' });
      return;
    }
    res.status(200).json(prompt);
  } catch (error) {
    console.error('Error fetching prompt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updatePrompt = async (req: Request, res: Response): Promise<void> => {
  try {
    const prompt = await Prompt.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    
    if (!prompt) {
      res.status(404).json({ message: 'Prompt not found' });
      return;
    }
    
    res.status(200).json(prompt);
  } catch (error) {
    console.error('Error updating prompt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deletePrompt = async (req: Request, res: Response): Promise<void> => {
  try {
    const prompt = await Prompt.findByIdAndDelete(req.params.id);
    
    if (!prompt) {
      res.status(404).json({ message: 'Prompt not found' });
      return;
    }
    
    res.status(200).json({ message: 'Prompt deleted successfully' });
  } catch (error) {
    console.error('Error deleting prompt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
