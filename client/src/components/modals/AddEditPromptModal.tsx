import { useState, useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import type { Prompt, PromptFormData, Category } from '../../types';
import { CATEGORIES } from '../../types';
import { validatePromptForm } from '../../utils/validation';
import { Input, Textarea } from '../shared/Input';
import { Button } from '../shared/Button';
import { X, Tag } from 'lucide-react';

interface AddEditPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  promptToEdit?: Prompt;
  onSubmit: (data: PromptFormData) => void;
}

const defaultFormData: PromptFormData = {
  title: '',
  content: '',
  description: '',
  category: CATEGORIES[0],
  tags: [],
};

export function AddEditPromptModal({ isOpen, onClose, promptToEdit, onSubmit }: AddEditPromptModalProps) {
  const isEditMode = !!promptToEdit;

  const [formData, setFormData] = useState<PromptFormData>({ ...defaultFormData });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const modalRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (promptToEdit) {
        setFormData({
          title: promptToEdit.title,
          content: promptToEdit.content,
          description: promptToEdit.description || '',
          category: promptToEdit.category,
          tags: [...promptToEdit.tags],
        });
      } else {
        setFormData({ ...defaultFormData });
      }
      setErrors({});
      setTagInput('');

      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, promptToEdit]);

  // Focus trap and Escape
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validatePromptForm(formData);

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(formData);
    } else {
      setErrors(validationErrors);
    }
  };

  const handleAddTag = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^,|,$/g, '');
      if (newTag && !formData.tags.includes(newTag)) {
        setFormData({ ...formData, tags: [...formData.tags, newTag] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop bg-black/50 p-4" onClick={onClose}>
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="modal-content bg-white dark:bg-surface-800 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-surface-200 dark:border-surface-700">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {isEditMode ? 'Edit Prompt' : 'Create New Prompt'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <Input
            label="Title"
            ref={titleInputRef}
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            error={errors.title}
            placeholder="E.g., Generate React Component"
            maxLength={100}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
              className="w-full px-3 py-2 bg-white dark:bg-surface-800 border border-surface-300 dark:border-surface-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-gray-100 transition-colors duration-200"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="text-sm text-red-500 mt-1">{errors.category}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Prompt Content
              </label>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formData.content.length} / 5000
              </span>
            </div>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              error={errors.content}
              placeholder="Enter your prompt content here..."
              rows={6}
              maxLength={5000}
            />
          </div>

          <Textarea
            label="Description (Optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            error={errors.description}
            placeholder="Briefly describe what this prompt does..."
            rows={2}
            maxLength={500}
          />

          <div>
            <div className="flex items-center gap-2 mb-1">
              <Tag size={14} className="text-gray-500" />
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Tags
              </label>
            </div>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Type a tag and press Enter or comma"
              helperText="Press Enter or comma to add a tag"
            />
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 cursor-pointer hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors"
                    onClick={() => removeTag(tag)}
                    title="Click to remove"
                  >
                    {tag}
                    <X size={12} />
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-surface-200 dark:border-surface-700 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} type="button">
            {isEditMode ? 'Save Changes' : 'Create Prompt'}
          </Button>
        </div>
      </div>
    </div>
  );
}
