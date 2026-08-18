import { Search, Sparkles, Menu, X, Plus } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '../shared/Button';
import { useState } from 'react';

interface NavbarProps {
  onToggleSidebar: () => void;
  onAddPrompt: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function Navbar({
  onToggleSidebar,
  onAddPrompt,
  searchQuery,
  onSearchChange,
  searchInputRef
}: NavbarProps) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-surface-950/80 border-b border-surface-200 dark:border-surface-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <button
              type="button"
              className="p-2 -ml-2 mr-2 md:hidden rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-surface-800 focus:outline-none"
              onClick={onToggleSidebar}
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex-shrink-0 flex items-center gap-2">
              <div className="p-1.5 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <Sparkles className="h-5 w-5 text-primary-600 dark:text-primary-500" />
              </div>
              <span className="font-bold text-lg text-gray-900 dark:text-white hidden sm:block">
                AI Prompt Library
              </span>
            </div>
          </div>

          {/* Desktop Search */}
          <div className="flex-1 flex items-center justify-center px-2 lg:ml-6 lg:justify-end hidden md:flex">
            <div className="max-w-lg w-full lg:max-w-xs relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                className="block w-full pl-10 pr-10 py-2 border border-surface-300 dark:border-surface-700 rounded-lg leading-5 bg-surface-50 dark:bg-surface-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all duration-200"
                placeholder="Search prompts... (Ctrl+K)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                  onClick={() => onSearchChange('')}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              className="p-2 md:hidden rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-surface-800"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
            >
              <Search className="h-5 w-5" />
            </button>

            <ThemeToggle />
            
            <Button onClick={onAddPrompt} size="sm" className="hidden sm:flex">
              <Plus className="w-4 h-4 mr-1" />
              Add Prompt
            </Button>
            <Button onClick={onAddPrompt} size="sm" className="sm:hidden px-2">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {isMobileSearchOpen && (
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-10 py-2 border border-surface-300 dark:border-surface-700 rounded-lg leading-5 bg-surface-50 dark:bg-surface-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Search prompts..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                onClick={() => onSearchChange('')}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
