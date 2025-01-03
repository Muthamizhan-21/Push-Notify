import React, { ReactNode } from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  modalClassName?: string;
}

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer,
  modalClassName = ''
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" onClick={onClose}></div>
      
      <div 
        className={`relative z-50 w-full max-w-lg mx-auto transform rounded-lg bg-white dark:bg-gray-800 text-left align-middle shadow-xl transition-all ${modalClassName}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-headline"
      >
        {/* Modal header */}
        <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <h3 
            className="text-lg leading-6 font-medium text-gray-900 dark:text-white" 
            id="modal-headline"
          >
            {title}
          </h3>
        </div>

        {/* Modal content */}
        <div className="px-4 sm:px-6">
          {children}
        </div>

        {/* Modal footer */}
        {footer && (
          <div className="bg-white dark:bg-gray-800 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
