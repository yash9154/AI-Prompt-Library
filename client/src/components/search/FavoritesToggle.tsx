import { Heart } from 'lucide-react';

interface FavoritesToggleProps {
  isActive: boolean;
  onToggle: () => void;
}

export function FavoritesToggle({ isActive, onToggle }: FavoritesToggleProps) {
  return (
    <button
      onClick={onToggle}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg border transition-all sm:text-sm font-medium
        ${isActive 
          ? 'bg-primary-500 border-primary-500 text-white shadow-sm hover:bg-primary-600' 
          : 'bg-transparent border-transparent text-surface-600 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-800'}
      `}
    >
      <Heart 
        className={`h-4 w-4 ${isActive ? 'fill-current' : ''}`} 
      />
      Favorites
    </button>
  );
}
