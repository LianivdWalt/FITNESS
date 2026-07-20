import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-paddock-dark border border-paddock-green rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[85vh] overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3 sticky top-0 bg-paddock-dark pb-2">
          <h2 className="text-lg font-semibold text-paddock-cream">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-paddock-green/20 text-paddock-cream"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
