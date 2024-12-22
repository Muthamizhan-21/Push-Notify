import React, { useState, useMemo } from 'react';
import { Check, Users, UserCircle } from 'lucide-react';
import { SearchInput } from '../Search/SearchInput';

interface User {
  id: string;
  name: string;
  type: 'user' | 'group';
}

interface UserSelectProps {
  selectedUsers: string[];
  onChange: (users: string[]) => void;
  error?: string;
}

// Mock data - replace with actual data from your backend
const MOCK_DATA: User[] = [
  { id: '1', name: 'John Doe', type: 'user' },
  { id: '2', name: 'Jane Smith', type: 'user' },
  { id: '3', name: 'Marketing Team', type: 'group' },
  { id: '4', name: 'Development Team', type: 'group' },
];

export function UserSelect({ selectedUsers, onChange, error }: UserSelectProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return MOCK_DATA.filter((item) => 
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const groupedData = useMemo(() => {
    const users = filteredData.filter((item) => item.type === 'user');
    const groups = filteredData.filter((item) => item.type === 'group');
    return { users, groups };
  }, [filteredData]);

  const toggleSelection = (id: string) => {
    const newSelection = selectedUsers.includes(id)
      ? selectedUsers.filter(userId => userId !== id)
      : [...selectedUsers, id];
    onChange(newSelection);
  };

  const renderSection = (items: User[], icon: React.ReactNode, title: string) => {
    if (items.length === 0) return null;
    
    return (
      <div>
        <div className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 flex items-center gap-2">
          {icon}
          {title}
        </div>
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleSelection(item.id)}
            className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <div className="flex-1">{item.name}</div>
            {selectedUsers.includes(item.id) && (
              <Check className="h-5 w-5 text-blue-600" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mt-1 space-y-2">
      <SearchInput
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search users and groups..."
      />
      
      <div className={`border ${
        error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
      } rounded-md divide-y divide-gray-200 dark:divide-gray-700 max-h-48 overflow-y-auto`}>
        {renderSection(groupedData.users, <UserCircle className="h-4 w-4" />, 'Users')}
        {renderSection(groupedData.groups, <Users className="h-4 w-4" />, 'Groups')}
        
        {filteredData.length === 0 && (
          <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400 text-center">
            No results found
          </div>
        )}
      </div>

      {error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : (
        <p className="text-sm text-gray-500">
          {selectedUsers.length} recipient{selectedUsers.length !== 1 ? 's' : ''} selected
        </p>
      )}
    </div>
  );
}