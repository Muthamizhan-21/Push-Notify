import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { UserSelect } from '../User/UserSelect';

interface CreateNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; message: string; userIds: string[] }) => void;
}

export function CreateNotificationModal({ isOpen, onClose, onSubmit }: CreateNotificationModalProps) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ title?: string; message?: string; users?: string }>();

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
    
    if (selectedUsers.length === 0) {
      newErrors.users = 'Select at least one user';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit({
        title: title.trim(),
        message: message.trim(),
        userIds: selectedUsers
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
            rows={4}
            className={`mt-1 block w-full rounded-md border ${
              errors?.message ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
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
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Recipients
          </label>
          <UserSelect
            selectedUsers={selectedUsers}
            onChange={setSelectedUsers}
            error={errors?.users}
          />
        </div>
      </div>
    </Modal>
  );
}