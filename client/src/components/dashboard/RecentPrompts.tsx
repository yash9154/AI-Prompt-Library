import { Clock } from 'lucide-react';
import type { Prompt } from '../../types';
import { Badge } from '../shared/Badge';

interface RecentPromptsProps {
  prompts: Prompt[];
  onView: (prompt: Prompt) => void;
}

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

export function RecentPrompts({ prompts, onView }: RecentPromptsProps) {
  return (
    <div className="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="p-5 border-b border-surface-200 dark:border-surface-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-gray-500" />
          Recently Added
        </h2>
      </div>
      <div className="flex-1 overflow-auto">
        {prompts.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            No prompts yet. Create your first prompt!
          </div>
        ) : (
          <ul className="divide-y divide-surface-100 dark:divide-surface-800">
            {prompts.map((prompt) => (
              <li
                key={prompt.id}
                onClick={() => onView(prompt)}
                className="p-4 hover:bg-surface-50 dark:hover:bg-surface-800/50 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {prompt.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge category={prompt.category} />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {getRelativeTime(prompt.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
