import { 
  LayoutDashboard, 
  FileText, 
  Heart, 
  Upload, 
  Download, 
  X,
  Code2, 
  Megaphone, 
  PenLine, 
  Mail, 
  FileUser, 
  Database, 
  Palette, 
  Share2, 
  Zap, 
  MoreHorizontal
} from 'lucide-react';
import type { ElementType } from 'react';
import type { Category } from '../../types';
import { CATEGORIES } from '../../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: 'dashboard' | 'all' | 'favorites' | Category | string;
  onViewChange: (view: string) => void;
  onImport: () => void;
  onExport: () => void;
  promptCounts: Record<string, number>;
}

const CATEGORY_ICONS: Record<Category, ElementType> = {
  'Coding': Code2,
  'Marketing': Megaphone,
  'Content Writing': PenLine,
  'Email': Mail,
  'Resume': FileUser,
  'SQL': Database,
  'Design': Palette,
  'Social Media': Share2,
  'Productivity': Zap,
  'Others': MoreHorizontal,
};

export function Sidebar({
  isOpen,
  onClose,
  activeView,
  onViewChange,
  onImport,
  onExport,
  promptCounts
}: SidebarProps) {
  const mainItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'all', label: 'All Prompts', icon: FileText },
    { id: 'favorites', label: 'Favorites', icon: Heart },
  ];

  const handleViewChange = (view: string) => {
    onViewChange(view);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const navItemClass = (id: string) => `
    flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors
    ${activeView === id 
      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' 
      : 'text-gray-700 dark:text-gray-300 hover:bg-surface-100 dark:hover:bg-surface-800'}
  `;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-surface-950 border-r border-surface-200 dark:border-surface-800 
        transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-[calc(100vh-4rem)] md:z-0
        overflow-y-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-4 md:hidden flex justify-between items-center border-b border-surface-200 dark:border-surface-800">
          <span className="font-bold text-lg text-gray-900 dark:text-white">Menu</span>
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Main Navigation */}
          <div>
            <div className="space-y-1">
              {mainItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleViewChange(item.id)}
                  className={navItemClass(item.id)}
                >
                  <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${activeView === item.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-500'}`} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id === 'all' && (
                    <span className="bg-surface-100 dark:bg-surface-800 text-gray-600 dark:text-gray-400 py-0.5 px-2 rounded-full text-xs">
                      {promptCounts['all'] || 0}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Categories
            </h3>
            <div className="space-y-1">
              {CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                  <button
                    key={category}
                    onClick={() => handleViewChange(category)}
                    className={navItemClass(category)}
                  >
                    <Icon className={`mr-3 flex-shrink-0 h-5 w-5 ${activeView === category ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-500'}`} />
                    <span className="flex-1 text-left truncate">{category}</span>
                    {(promptCounts[category] || 0) > 0 && (
                      <span className="bg-surface-100 dark:bg-surface-800 text-gray-600 dark:text-gray-400 py-0.5 px-2 rounded-full text-xs">
                        {promptCounts[category]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div>
            <h3 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Actions
            </h3>
            <div className="space-y-1">
              <button
                onClick={onImport}
                className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              >
                <Upload className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400" />
                Import Data
              </button>
              <button
                onClick={onExport}
                className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              >
                <Download className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400" />
                Export Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
