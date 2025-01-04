import React, { useState } from 'react';
import { Modal } from '../../Modal/Modal';
import { RecipientSelector } from './RecipientSelector';
import { useToast } from '../../../hooks/useToast';

interface Recipient {
  id: string;
  label: string;
}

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
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [errors, setErrors] = useState<{ title?: string; message?: string; recipients?: string }>();
  
  const { addToast } = useToast();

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
      addToast('Notification sent successfully!');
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Notification"
      footer={footer}
    >
      <div className="space-y-4 p-4 sm:p-6">
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full rounded-md border ${
              errors?.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
            placeholder="Enter notification title"
          />
          {errors?.title && (
            <p className="mt-1 text-sm text-red-500">{errors.title}</p>
          )}
        </div>

        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            className={`w-full rounded-md border ${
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

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Recipients
          </label>
          <div className="flex">
            <div className="flex border rounded-t-lg dark:border-gray-600 w-full">
              <button 
                className={`flex-1 p-2 text-sm ${activeTab === 'users' ? 'bg-blue-50 border-b-2 border-blue-500' : ''}`}
                onClick={() => {
                  setActiveTab('users');
                  setSearchQuery('');
                  setSelectedIds([]);
                }}
              >
                Users
              </button>
              <button 
                className={`flex-1 p-2 text-sm ${activeTab === 'groups' ? 'bg-blue-50 border-b-2 border-blue-500' : ''}`}
                onClick={() => {
                  setActiveTab('groups');
                  setSearchQuery('');
                  setSelectedIds([]);
                }}
              >
                Groups
              </button>
            </div>
          </div>
          <div>
            <RecipientSelector
              type={activeTab}
              selectedIds={selectedIds}
              onToggle={(id: string) => {
                if (id === 'all_select') {
                  // Select all users/groups
                  const allIds = recipients
                    .filter((r: Recipient) => r.id !== 'all')
                    .map((r: Recipient) => r.id);
                  setSelectedIds(allIds);
                } else if (id === 'all_deselect') {
                  // Deselect all users/groups
                  setSelectedIds([]);
                } else {
                  // Toggle individual user/group
                  setSelectedIds((prev: string[]) => 
                    prev.includes(id) 
                      ? prev.filter((existingId: string) => existingId !== id)
                      : [...prev, id]
                  );
                }
              }}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onRecipientsUpdate={(updatedRecipients: Recipient[]) => {
                // Store recipients for 'all' selection logic
                setRecipients(updatedRecipients);
              }}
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
    </Modal>
  );
}
