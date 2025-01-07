import React, { useState } from 'react';
import { UsersPage } from './UsersPage';
import { GroupsPage } from './GroupsPage';

export const UsersAndGroupsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'groups'>('users');

  return (
    <div className="flex flex-col h-full">
      {/* Tab Navigation */}
      <div className="flex border-b dark:border-gray-700">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-3 text-center transition-colors duration-200 ${
            activeTab === 'users' 
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Users
        </button>
        <button
          onClick={() => setActiveTab('groups')}
          className={`flex-1 py-3 text-center transition-colors duration-200 ${
            activeTab === 'groups' 
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Groups
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'users' ? <UsersPage /> : <GroupsPage />}
      </div>
    </div>
  );
};
