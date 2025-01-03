import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { Notification } from '../../types';

interface ViewNotificationModalProps {
  notification: Notification | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ViewNotificationModal({ 
  notification, 
  isOpen, 
  onClose 
}: ViewNotificationModalProps) {
  if (!notification) return null;

  // Helper function to format date and handle invalid dates
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      // Check if date is valid
      return isNaN(date.getTime()) 
        ? 'Unknown Date' 
        : date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
    } catch (error) {
      return 'Unknown Date';
    }
  };

  const handleRedirect = () => {
    if (notification.redirect_url) {
      window.open(notification.redirect_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div 
      className={`
        fixed inset-0 z-50 flex items-center justify-center 
        bg-black bg-opacity-50 
        ${isOpen ? 'visible' : 'invisible'}
      `}
      onClick={onClose}
    >
      <div 
        className="
          bg-white dark:bg-gray-800 
          rounded-lg 
          w-11/12 max-w-md 
          max-h-[80vh] 
          flex flex-col 
          relative
          overflow-hidden
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Redirect Icon */}
        {notification.redirect_url && (
          <button 
            onClick={handleRedirect}
            className="
              absolute top-4 right-4 
              text-gray-600 dark:text-gray-300 
              hover:text-blue-600
            "
          >
            <ExternalLink className="w-6 h-6" />
          </button>
        )}

        {/* Notification Content */}
        <div className="p-6 flex flex-col overflow-y-auto">
          <h2 className="
            text-lg font-semibold 
            text-gray-900 dark:text-white 
            mb-4 break-words
          ">
            {notification.title}
          </h2>
          
          <p className="
            text-gray-700 dark:text-gray-300 
            mb-4 
            break-words 
            whitespace-pre-wrap
          ">
            {notification.message}
          </p>

          <div className="
            text-sm text-gray-500 dark:text-gray-400 
            mt-auto 
            pt-4 
            border-t border-gray-200 dark:border-gray-700
          ">
            {formatDate(notification.creation)}
          </div>
        </div>
      </div>
    </div>
  );
}