import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../shared/Button';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  promptTitle: string;
}

export function DeleteConfirmDialog({ isOpen, onClose, onConfirm, promptTitle }: DeleteConfirmDialogProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        cancelBtnRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        className="modal-content bg-white dark:bg-surface-800 rounded-lg shadow-xl w-full max-w-sm flex flex-col p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          
          <h3 id="delete-dialog-title" className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Delete Prompt
          </h3>
          
          <p id="delete-dialog-description" className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Are you sure you want to delete "{promptTitle}"? <br/>
            This action cannot be undone.
          </p>
        </div>

        <div className="flex gap-3 justify-center w-full">
          <Button ref={cancelBtnRef} variant="secondary" className="w-full justify-center" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" className="w-full justify-center" onClick={() => {
            onConfirm();
            onClose();
          }}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
