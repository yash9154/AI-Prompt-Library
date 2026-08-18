import mongoose, { Schema } from 'mongoose';

export interface IPrompt {
  title: string;
  content: string;
  category: string;
  tags: string[];
  description: string;
  isFavorite: boolean;
  isPinned: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export const CATEGORIES = [
  'Coding',
  'Marketing',
  'Content Writing',
  'Email',
  'Resume',
  'SQL',
  'Design',
  'Social Media',
  'Productivity',
  'Others'
] as const;

const PromptSchema = new Schema<IPrompt>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    content: { type: String, required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    tags: { type: [String], default: [] },
    description: { type: String, default: '', maxlength: 500 },
    isFavorite: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: unknown, ret: Record<string, unknown>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      transform: (_doc: unknown, ret: Record<string, unknown>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const Prompt = mongoose.model<IPrompt>('Prompt', PromptSchema);
