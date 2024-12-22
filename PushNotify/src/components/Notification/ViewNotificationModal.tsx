import React from 'react';
import { Modal } from '../Modal/Modal';
import type { Notification } from '../../types';

interface ViewNotificationModalProps {
  notification: Notification | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ViewNotificationModal({ notification, isOpen, onClose }: ViewNotificationModalProps) {
  if (!notification) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={notification.title}
    >
      <div className="space-y-4">
        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
          {notification.message}
        </p>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(notification.timestamp).toLocaleString()}
        </div>
      </div>
    </Modal>
  );
}