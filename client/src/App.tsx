import { useState, useRef, useMemo, useCallback } from 'react';
import { PromptProvider } from './context/PromptContext';
import { ThemeProvider } from './context/ThemeContext';
import { usePrompts } from './hooks/usePrompts';
import { useDebounce } from './hooks/useDebounce';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { ToastContainer } from './components/shared/Toast';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { StatsCards } from './components/dashboard/StatsCards';
import { RecentPrompts } from './components/dashboard/RecentPrompts';
import { SearchBar } from './components/search/SearchBar';
import { CategoryFilter } from './components/search/CategoryFilter';
import { SortDropdown } from './components/search/SortDropdown';
import { FavoritesToggle } from './components/search/FavoritesToggle';
import { PromptCard } from './components/prompt-card/PromptCard';
import { AddEditPromptModal } from './components/modals/AddEditPromptModal';
import { PromptDetailsModal } from './components/modals/PromptDetailsModal';
import { DeleteConfirmDialog } from './components/modals/DeleteConfirmDialog';
import { exportPrompts, importPrompts } from './utils/exportImport';
import { Spinner } from './components/shared/Spinner';
import toast from 'react-hot-toast';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Prompt, PromptFormData, SortOption, Category } from './types';
import { CATEGORIES } from './types';
import { Plus } from 'lucide-react';

// Sortable wrapper for PromptCard
function SortablePromptCard({
  prompt,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleFavorite,
  onTogglePin,
  onView,
}: {
  prompt: Prompt;
  onEdit: (prompt: Prompt) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onView: (prompt: Prompt) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prompt.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto' as const,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <PromptCard
        prompt={prompt}
        onEdit={onEdit}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        onToggleFavorite={onToggleFavorite}
        onTogglePin={onTogglePin}
        onView={onView}
        isDragging={isDragging}
        dragHandleProps={{ listeners: listeners as Record<string, unknown>, attributes: attributes as unknown as Record<string, unknown> }}
      />
    </div>
  );
}

// Main app content (needs to be inside providers to use context)
function AppContent() {
  const {
    prompts,
    addPrompt,
    updatePrompt,
    deletePrompt,
    toggleFavorite,
    togglePin,
    duplicatePrompt,
    reorderPrompts,
    importPrompts: importPromptsAction,
    isLoading,
  } = usePrompts();

  // View state
  const [activeView, setActiveView] = useState<'dashboard' | 'all' | 'favorites' | Category>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Modal state
  const [addEditModalOpen, setAddEditModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [promptToDelete, setPromptToDelete] = useState<{ id: string; title: string } | null>(null);

  // Refs
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Debounced search
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Close all modals
  const closeAllModals = useCallback(() => {
    setAddEditModalOpen(false);
    setDetailsModalOpen(false);
    setDeleteDialogOpen(false);
    setSelectedPrompt(null);
    setPromptToDelete(null);
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts(searchInputRef, closeAllModals);

  // Filtered and sorted prompts (memoized)
  const filteredPrompts = useMemo(() => {
    let filtered = [...prompts];

    // Apply view-based filtering
    if (activeView === 'favorites') {
      filtered = filtered.filter((p) => p.isFavorite);
    } else if (activeView !== 'dashboard' && activeView !== 'all') {
      // Category view
      filtered = filtered.filter((p) => p.category === activeView);
    }

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.content.toLowerCase().includes(query)
      );
    }

    // Category dropdown filter (additional to sidebar)
    if (categoryFilter) {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }

    // Favorites toggle
    if (favoritesOnly) {
      filtered = filtered.filter((p) => p.isFavorite);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'a-z':
          return a.title.localeCompare(b.title);
        case 'z-a':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    // Pinned prompts float to top
    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });

    return filtered;
  }, [prompts, debouncedSearch, categoryFilter, sortOption, favoritesOnly, activeView]);

  // Dashboard stats (memoized)
  const stats = useMemo(() => {
    const categoriesInUse = new Set(prompts.map((p) => p.category)).size;
    const recentPrompts = [...prompts]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
    return {
      total: prompts.length,
      favorites: prompts.filter((p) => p.isFavorite).length,
      categoriesCount: categoriesInUse,
      recentPrompts,
    };
  }, [prompts]);

  // Category counts for sidebar
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: prompts.length, favorites: prompts.filter((p) => p.isFavorite).length };
    CATEGORIES.forEach((cat) => {
      counts[cat] = prompts.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [prompts]);

  // Drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = filteredPrompts.findIndex((p) => p.id === active.id);
        const newIndex = filteredPrompts.findIndex((p) => p.id === over.id);
        const reordered = arrayMove(filteredPrompts, oldIndex, newIndex).map((p, i) => ({
          ...p,
          order: i,
        }));
        // We need to update the full prompts array
        const updatedAll = prompts.map((p) => {
          const reorderedPrompt = reordered.find((r) => r.id === p.id);
          return reorderedPrompt ? reorderedPrompt : p;
        });
        reorderPrompts(updatedAll);
      }
    },
    [filteredPrompts, prompts, reorderPrompts]
  );

  // Handlers
  const handleAddPrompt = useCallback(() => {
    setSelectedPrompt(null);
    setAddEditModalOpen(true);
  }, []);

  const handleEditPrompt = useCallback((prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setAddEditModalOpen(true);
  }, []);

  const handleViewPrompt = useCallback((prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setDetailsModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((id: string) => {
    const prompt = prompts.find((p) => p.id === id);
    if (prompt) {
      setPromptToDelete({ id, title: prompt.title });
      setDeleteDialogOpen(true);
    }
  }, [prompts]);

  const handleConfirmDelete = useCallback(() => {
    if (promptToDelete) {
      deletePrompt(promptToDelete.id);
      setDeleteDialogOpen(false);
      setDetailsModalOpen(false);
      setPromptToDelete(null);
    }
  }, [promptToDelete, deletePrompt]);

  const handleSubmitPrompt = useCallback(
    (data: PromptFormData) => {
      if (selectedPrompt) {
        updatePrompt(selectedPrompt.id, data);
      } else {
        addPrompt(data);
      }
      setAddEditModalOpen(false);
      setSelectedPrompt(null);
    },
    [selectedPrompt, addPrompt, updatePrompt]
  );

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const imported = await importPrompts(file);
        importPromptsAction(imported);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to import prompts');
      }
    };
    input.click();
  }, [importPromptsAction]);

  const handleExport = useCallback(() => {
    if (prompts.length === 0) {
      toast.error('No prompts to export');
      return;
    }
    exportPrompts(prompts);
    toast.success('Prompts exported successfully!');
  }, [prompts]);

  const handleViewChange = useCallback((view: string) => {
    setActiveView(view as typeof activeView);
    setSidebarOpen(false);
    // Reset filters when changing view
    setSearchQuery('');
    setCategoryFilter('');
    setFavoritesOnly(false);
  }, []);

  const showPromptsList = activeView !== 'dashboard';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onViewChange={handleViewChange}
        onImport={handleImport}
        onExport={handleExport}
        promptCounts={categoryCounts}
      />

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onAddPrompt={handleAddPrompt}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchInputRef={searchInputRef}
        />

        {/* Content area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {activeView === 'dashboard' ? (
            /* Dashboard View */
            <div className="max-w-7xl mx-auto space-y-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Dashboard
                </h1>
                <p className="mt-1 text-gray-500 dark:text-gray-400">
                  Overview of your prompt library
                </p>
              </div>
              <StatsCards
                totalPrompts={stats.total}
                favoriteCount={stats.favorites}
                categoriesCount={stats.categoriesCount}
                recentCount={stats.recentPrompts.length}
              />
              <RecentPrompts
                prompts={stats.recentPrompts}
                onView={handleViewPrompt}
              />
            </div>
          ) : (
            /* Prompts List View */
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {activeView === 'all'
                      ? 'All Prompts'
                      : activeView === 'favorites'
                      ? 'Favorite Prompts'
                      : activeView}
                  </h1>
                  <p className="mt-1 text-gray-500 dark:text-gray-400">
                    {filteredPrompts.length} prompt{filteredPrompts.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <button
                  onClick={handleAddPrompt}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium shadow-sm hover:shadow-md transition-all duration-200 sm:hidden"
                >
                  <Plus className="w-4 h-4" />
                  New Prompt
                </button>
              </div>

              {/* Filters bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 sm:hidden">
                  <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    inputRef={searchInputRef}
                  />
                </div>
                <CategoryFilter
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                />
                <SortDropdown
                  value={sortOption}
                  onChange={setSortOption}
                />
                <FavoritesToggle
                  isActive={favoritesOnly}
                  onToggle={() => setFavoritesOnly(!favoritesOnly)}
                />
              </div>

              {/* Prompts grid */}
              {isLoading && prompts.length === 0 ? (
                <div className="flex items-center justify-center py-20">
                  <Spinner size="lg" />
                </div>
              ) : filteredPrompts.length === 0 ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-100 dark:bg-surface-800 mb-4">
                    <Plus className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">
                    {prompts.length === 0 ? 'No prompts yet' : 'No matching prompts'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    {prompts.length === 0
                      ? 'Create your first prompt to get started!'
                      : 'Try adjusting your search or filters'}
                  </p>
                  {prompts.length === 0 && (
                    <button
                      onClick={handleAddPrompt}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-all duration-200"
                    >
                      <Plus className="w-4 h-4" />
                      Create Prompt
                    </button>
                  )}
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={filteredPrompts.map((p) => p.id)}
                    strategy={rectSortingStrategy}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredPrompts.map((prompt) => (
                        <SortablePromptCard
                          key={prompt.id}
                          prompt={prompt}
                          onEdit={handleEditPrompt}
                          onDelete={handleDeleteClick}
                          onDuplicate={duplicatePrompt}
                          onToggleFavorite={toggleFavorite}
                          onTogglePin={togglePin}
                          onView={handleViewPrompt}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <AddEditPromptModal
        isOpen={addEditModalOpen}
        onClose={() => {
          setAddEditModalOpen(false);
          setSelectedPrompt(null);
        }}
        promptToEdit={selectedPrompt || undefined}
        onSubmit={handleSubmitPrompt}
      />

      <PromptDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedPrompt(null);
        }}
        prompt={selectedPrompt}
        onEdit={(p) => {
          setDetailsModalOpen(false);
          handleEditPrompt(p);
        }}
        onDelete={(id) => {
          setDetailsModalOpen(false);
          handleDeleteClick(id);
        }}
      />

      <DeleteConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setPromptToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        promptTitle={promptToDelete?.title || ''}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PromptProvider>
        <ToastContainer />
        <AppContent />
      </PromptProvider>
    </ThemeProvider>
  );
}
