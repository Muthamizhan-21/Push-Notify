import React from 'react';
import { Check } from 'lucide-react';
import type { Recipient } from '../../../types';

interface RecipientListProps {
  recipients: Recipient[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function RecipientList({ recipients, selectedIds, onToggle }: RecipientListProps) {
  if (recipients.length === 0) {
    return (
      <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400 text-center">
        No recipients found
      </div>
    );
  }

  return (
    <div className="scrollbar-hide overflow-y-auto max-h-48">
      {recipients.map((recipient) => (
        <div
          key={recipient.id}
          onClick={() => onToggle(recipient.id)}
          className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <div className="flex-1">{recipient.name}</div>
          {selectedIds.includes(recipient.id) && (
            <Check className="h-5 w-5 text-blue-600" />
          )}
        </div>
      ))}
    </div>
  );
}