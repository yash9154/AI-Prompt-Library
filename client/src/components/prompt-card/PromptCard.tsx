import { memo, type MouseEvent } from 'react';
import type { Prompt, Category } from '../../types';
import toast from 'react-hot-toast';
import { Heart, Pin, Clock } from 'lucide-react';
import { Badge } from '../shared/Badge';
import { PromptCardActions } from './PromptCardActions';
import { DragHandle } from './DragHandle';

interface PromptCardProps {
  prompt: Prompt;
  onEdit: (prompt: Prompt) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onView: (prompt: Prompt) => void;
  isDragging?: boolean;
  dragHandleProps?: {
    listeners?: Record<string, unknown>;
    attributes?: Record<string, unknown>;
  };
}

const categoryBorderColors: Record<Category, string> = {
  'Coding': 'border-l-blue-500',
  'Marketing': 'border-l-pink-500',
  'Content Writing': 'border-l-emerald-500',
  'Email': 'border-l-amber-500',
  'Resume': 'border-l-indigo-500',
  'SQL': 'border-l-red-500',
  'Design': 'border-l-violet-500',
  'Social Media': 'border-l-cyan-500',
  'Productivity': 'border-l-green-500',
  'Others': 'border-l-gray-500',
};

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

function PromptCardComponent({
  prompt,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleFavorite,
  onTogglePin,
  onView,
  isDragging = false,
  dragHandleProps,
}: PromptCardProps) {
  const borderColor = categoryBorderColors[prompt.category] || categoryBorderColors['Others'];

  const handleToggleFavorite = (e: MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(prompt.id);
  };

  const handleCardClick = () => {
    onView(prompt);
  };

  const handleEdit = () => onEdit(prompt);
  const handleDelete = () => onDelete(prompt.id);
  const handleDuplicate = () => onDuplicate(prompt.id);
  const handleTogglePin = () => onTogglePin(prompt.id);

  return (
    <div
      className={`group relative flex flex-col bg-white dark:bg-surface-800 rounded-xl shadow-sm border border-surface-200 dark:border-surface-700 border-l-4 ${borderColor} ${isDragging ? 'opacity-50 ring-2 ring-primary-500' : ''} cursor-pointer overflow-hidden prompt-card min-h-[180px]`}
      onClick={handleCardClick}
    >
      {/* Top Bar */}
      <div className="flex justify-between items-start p-4 pb-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Drag Handle */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <DragHandle
              listeners={dragHandleProps?.listeners}
              attributes={dragHandleProps?.attributes}
            />
          </div>
          {prompt.isPinned && (
            <Pin size={16} className="text-primary-500 shrink-0 fill-current" />
          )}
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate" title={prompt.title}>
            {prompt.title}
          </h3>
        </div>
        <button
          onClick={handleToggleFavorite}
          className={`p-1.5 rounded-full transition-all duration-200 shrink-0 ${prompt.isFavorite ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-surface-700'} ${prompt.isFavorite ? 'heart-pulse' : ''}`}
          aria-label={prompt.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart size={18} className={prompt.isFavorite ? "fill-current" : ""} />
        </button>
      </div>

      {/* Body */}
      <div className="px-4 flex-1">
        <Badge category={prompt.category} className="mb-2" />
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mt-1 mb-3 leading-relaxed">
          {prompt.content}
        </p>
        
        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {prompt.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs bg-surface-100 dark:bg-surface-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full truncate max-w-[100px]" title={tag}>
                #{tag}
              </span>
            ))}
            {prompt.tags.length > 3 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">+{prompt.tags.length - 3} more</span>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-surface-100 dark:border-surface-700 flex justify-between items-center bg-surface-50/50 dark:bg-surface-900/30 mt-auto">
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 gap-1">
          <Clock size={12} />
          <span>{getRelativeTime(prompt.updatedAt)}</span>
        </div>
        
        {/* Hover Action Bar */}
        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <PromptCardActions
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onTogglePin={handleTogglePin}
            onCopy={() => {
              navigator.clipboard.writeText(prompt.content)
                .then(() => toast.success('Copied to clipboard!'))
                .catch(() => toast.error('Failed to copy'));
            }}
            isPinned={prompt.isPinned}
          />
        </div>
      </div>
    </div>
  );
}

export const PromptCard = memo(PromptCardComponent);
