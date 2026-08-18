import type { VercelRequest, VercelResponse } from '@vercel/node';
import connectDB from '../../server/src/config/db';
import { Prompt } from '../../server/src/models/Prompt';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await connectDB();
    const { id } = req.query as { id: string };

    if (req.method === 'GET') {
      const prompt = await Prompt.findById(id);
      if (!prompt) return res.status(404).json({ message: 'Prompt not found' });
      return res.status(200).json(prompt);
    }

    if (req.method === 'PUT') {
      const updated = await Prompt.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      if (!updated) return res.status(404).json({ message: 'Prompt not found' });
      return res.status(200).json(updated);
    }

    if (req.method === 'DELETE') {
      const deleted = await Prompt.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Prompt not found' });
      return res.status(200).json({ message: 'Prompt deleted successfully' });
    }

    res.setHeader('Allow', 'GET, PUT, DELETE');
    res.status(405).end('Method Not Allowed');
  } catch (error) {
    console.error('API /api/prompts/[id] error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}
