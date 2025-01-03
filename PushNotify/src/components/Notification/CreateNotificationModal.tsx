import React, { useState, useEffect } from 'react';
import { Modal, ModalProps } from '../Modal/Modal';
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
  const [recipients, setRecipients] = useState<{id: string, label: string}[]>([]);
  const [errors, setErrors] = useState<{ title?: string; message?: string; recipients?: string }>();

  // Update recipients when fetched from RecipientSelector
  const updateRecipients = (newRecipients: {id: string, label: string}[]) => {
    setRecipients(newRecipients);
  };

  // Prevent body scrolling and handle 'All Users' and 'All Groups' selection
  const handleToggle = (id: string) => {
    if (id === 'all_select') {
      // Select all users
      const allUserIds = recipients
        .filter((r: {id: string}) => r.id !== 'all')
        .map((r: {id: string}) => r.id);
      setSelectedIds(prev => [...new Set([...prev, ...allUserIds])]);
    } else if (id === 'all_deselect') {
      // Deselect all users
      setSelectedIds([]);
    } else {
      // Toggle individual recipient
      setSelectedIds(prev => 
        prev.includes(id)
          ? prev.filter(prevId => prevId !== id)
          : [...prev, id]
      );
    }
  };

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

  const modalProps: ModalProps = {
    isOpen,
    onClose,
    title: "Create Notification",
    footer,
    children: (
      <div className="space-y-4 overflow-hidden flex flex-col">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors?.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
            placeholder="Enter notification title"
          />
          {errors?.title && (
            <p className="mt-1 text-sm text-red-500">{errors.title}</p>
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
            className={`mt-1 block w-full rounded-md border ${
              errors?.message ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none`}
            placeholder="Enter notification message"
          />
          <div className="mt-1 flex justify-between">
            <p className="text-sm text-red-500">{errors?.message}</p>
            <p className="text-sm text-gray-500">
              {message.length}/500
            </p>
          </div>
        </div>

        <div className="flex-grow overflow-hidden flex flex-col">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Recipients
          </label>
          <div className="flex border rounded-lg dark:border-gray-600 mb-2">
            <button 
              className={`flex-1 p-2 rounded-l-lg ${activeTab === 'users' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
              onClick={() => {
                setActiveTab('users');
                setSearchQuery('');
              }}
            >
              Users
            </button>
            <button 
              className={`flex-1 p-2 rounded-r-lg ${activeTab === 'groups' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'}`}
              onClick={() => {
                setActiveTab('groups');
                setSearchQuery('');
              }}
            >
              Groups
            </button>
          </div>

          <div className="flex-grow overflow-hidden">
            <RecipientSelector
              type={activeTab}
              selectedIds={selectedIds}
              onToggle={handleToggle}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onRecipientsUpdate={updateRecipients}
            />
          </div>
          
          {errors?.recipients && (
            <p className="mt-1 text-sm text-red-500">{errors.recipients}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            {selectedIds.length} recipient{selectedIds.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    )
  };

  return <Modal {...modalProps} modalClassName="max-h-[90vh] flex flex-col" />;
}
