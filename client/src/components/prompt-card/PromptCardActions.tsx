import { Edit3, Trash2, Copy, Pin, Layers } from 'lucide-react';

interface PromptCardActionsProps {
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onTogglePin: () => void;
  onCopy: () => void;
  isPinned: boolean;
}

export function PromptCardActions({
  onEdit,
  onDelete,
  onDuplicate,
  onTogglePin,
  onCopy,
  isPinned
}: PromptCardActionsProps) {
  return (
    <>
      <button 
        onClick={onCopy}
        className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded transition-colors"
        title="Copy Content"
        aria-label="Copy Content"
      >
        <Copy size={16} />
      </button>
      <button 
        onClick={onTogglePin}
        className={`p-1.5 rounded transition-colors ${isPinned ? 'text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30' : 'text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30'}`}
        title={isPinned ? "Unpin Prompt" : "Pin Prompt"}
        aria-label={isPinned ? "Unpin Prompt" : "Pin Prompt"}
      >
        <Pin size={16} className={isPinned ? "fill-current" : ""} />
      </button>
      <button 
        onClick={onDuplicate}
        className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded transition-colors"
        title="Duplicate Prompt"
        aria-label="Duplicate Prompt"
      >
        <Layers size={16} />
      </button>
      <button 
        onClick={onEdit}
        className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded transition-colors"
        title="Edit Prompt"
        aria-label="Edit Prompt"
      >
        <Edit3 size={16} />
      </button>
      <button 
        onClick={onDelete}
        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
        title="Delete Prompt"
        aria-label="Delete Prompt"
      >
        <Trash2 size={16} />
      </button>
    </>
  );
}
