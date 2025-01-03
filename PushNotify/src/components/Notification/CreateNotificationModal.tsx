import React, { useState, useEffect } from 'react';
import { Modal } from '../Modal/Modal';
import { RecipientSelector } from './CreateNotificationModal/RecipientSelector';

interface CreateNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; message: string; recipientIds: string[] }) => void;
}

export function CreateNotificationModal({ isOpen, onClose, onSubmit }: CreateNotificationModalProps) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'groups'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ title?: string; message?: string; recipients?: string }>();

  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const validate = () => {
    const newErrors: typeof errors = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!message.trim()) {
      newErrors.message = 'Message is required';
    } else if (message.length > 500) {
      newErrors.message = 'Message cannot exceed 500 characters';
    }
    
    if (selectedIds.length === 0) {
      newErrors.recipients = 'Select at least one recipient';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit({
        title: title.trim(),
        message: message.trim(),
        recipientIds: selectedIds
      });
      onClose();
    }
  };

  const toggleRecipient = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id)
        ? prev.filter(prevId => prevId !== id)
        : [...prev, id]
    );
  };

  const footer = (
    <div className="flex justify-end space-x-3">
      <button
        onClick={onClose}
        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
      >
        Cancel
      </button>
      <button
        onClick={handleSubmit}
        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Send Notification
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Notification"
      footer={footer}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`mt-1 block w-11/12 mx-auto rounded-md border ${
              errors?.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
            placeholder="Enter notification title"
          />
          {errors?.title && (
            <p className="mt-1 text-sm text-red-500 w-11/12 mx-auto">{errors.title}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            className={`mt-1 block w-11/12 mx-auto rounded-md border ${
              errors?.message ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none`}
            placeholder="Enter notification message"
          />
          <div className="mt-1 w-11/12 mx-auto flex justify-between">
            <p className="text-sm text-red-500">{errors?.message}</p>
            <p className="text-sm text-gray-500">
              {message.length}/500
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Recipients
          </label>
          <div className="w-11/12 mx-auto mb-2">
            <div className="flex border rounded-lg dark:border-gray-600">
              <button 
                className={`flex-1 p-2 rounded-l-lg ${activeTab === 'users' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                onClick={() => setActiveTab('users')}
              >
                Users
              </button>
              <button 
                className={`flex-1 p-2 rounded-r-lg ${activeTab === 'groups' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
                onClick={() => setActiveTab('groups')}
              >
                Groups
              </button>
            </div>
          </div>

          <div className="w-11/12 mx-auto">
            <RecipientSelector
              type={activeTab}
              selectedIds={selectedIds}
              onToggle={toggleRecipient}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>
          
          {errors?.recipients && (
            <p className="mt-1 text-sm text-red-500 w-11/12 mx-auto">{errors.recipients}</p>
          )}
          <p className="mt-1 text-sm text-gray-500 w-11/12 mx-auto">
            {selectedIds.length} recipient{selectedIds.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    </Modal>
  );
}
