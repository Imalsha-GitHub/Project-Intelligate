import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface DeleteChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  chatTitle: string;
}

const DeleteChatModal: React.FC<DeleteChatModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  chatTitle
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={handleOverlayClick}
    >
      {/* Modal Overlay */}
      <div className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm animate-fade-in" />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-md mx-4 sm:mx-6 bg-white dark:bg-[#2A2A2A] rounded-2xl shadow-2xl animate-slide-in border border-chatgpt-light-border dark:border-chatgpt-dark-border">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-colors duration-200"
          aria-label="Close modal"
        >
          <XMarkIcon className="h-5 w-5 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
        </button>

        {/* Modal Content */}
        <div className="p-6 sm:p-8">
          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-bold text-chatgpt-light-text dark:text-chatgpt-dark-text mb-4">
            Delete chat?
          </h2>

          {/* Warning Message */}
          <div className="mb-6 space-y-3">
            <p className="text-sm sm:text-base text-chatgpt-light-text dark:text-chatgpt-dark-text">
              This will delete{' '}
              <span className="font-medium">
                "{chatTitle || 'Untitled Chat'}"
              </span>
              .
            </p>
            <p className="text-sm text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary">
              Visit settings to delete any memories saved during this chat.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
            {/* Cancel Button */}
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-chatgpt-light-text dark:text-chatgpt-dark-text bg-chatgpt-light-surface dark:bg-chatgpt-dark-surface hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded-xl transition-all duration-200"
            >
              Cancel
            </button>

            {/* Delete Button */}
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteChatModal;
