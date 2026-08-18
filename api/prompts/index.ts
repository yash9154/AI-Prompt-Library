import type { VercelRequest, VercelResponse } from '@vercel/node';
import connectDB from '../../server/src/config/db';
import { Prompt } from '../../server/src/models/Prompt';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await connectDB();

    if (req.method === 'GET') {
      const { category, favorite, search } = req.query;
      const query: any = {};

      if (category) query.category = category as string;
      if (favorite === 'true') query.isFavorite = true;
      if (search && typeof search === 'string') {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ];
      }

      const prompts = await Prompt.find(query).sort({ order: 1 });
      res.status(200).json(prompts);
      return;
    }

    if (req.method === 'POST') {
      const { title, content, category } = req.body;
      if (!title || !content || !category) {
        res.status(400).json({ message: 'Title, content, and category are required' });
        return;
      }

      const newPrompt = new Prompt(req.body);
      const saved = await newPrompt.save();
      res.status(201).json(saved);
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    res.status(405).end('Method Not Allowed');
  } catch (error) {
    console.error('API /api/prompts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}
