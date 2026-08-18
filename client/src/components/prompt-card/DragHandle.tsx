import { GripVertical } from 'lucide-react';

interface DragHandleProps {
  listeners?: Record<string, unknown>;
  attributes?: Record<string, unknown>;
}

export function DragHandle({ listeners, attributes }: DragHandleProps) {
  return (
    <button
      className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-surface-200 dark:hover:bg-surface-700 text-gray-400 dark:text-gray-500 transition-colors touch-none"
      {...(listeners as Record<string, unknown>)}
      {...(attributes as Record<string, unknown>)}
      aria-label="Drag to reorder"
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
}
