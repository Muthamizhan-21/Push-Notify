import React from 'react';
import { SearchInput } from '../../Search/SearchInput';
import type { Recipient } from '../../../types';

interface RecipientSelectorProps {
  recipients: Recipient[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  type: 'users' | 'groups';
}

export function RecipientSelector({
  recipients,
  selectedIds,
  onToggle,
  searchQuery,
  onSearchChange,
  type
}: RecipientSelectorProps) {
  const filteredRecipients = recipients.filter(recipient =>
    recipient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 min-h-0">
      <SearchInput
        value={searchQuery}
        onChange={onSearchChange}
        placeholder={`Search ${type}...`}
      />
      <div className="mt-2 overflow-y-auto scrollbar-hide" style={{ maxHeight: '200px' }}>
        {filteredRecipients.map((recipient) => (
          <div
            key={recipient.id}
            onClick={() => onToggle(recipient.id)}
            className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(recipient.id)}
              onChange={() => onToggle(recipient.id)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-3">{recipient.name}</span>
          </div>
        ))}
        {filteredRecipients.length === 0 && (
          <div className="px-3 py-2 text-sm text-gray-500 text-center">
            No {type} found
          </div>
        )}
      </div>
    </div>
  );
}