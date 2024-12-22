import React from 'react';
import { Users, UserCircle } from 'lucide-react';

interface Tab {
  id: 'users' | 'groups';
  label: string;
  icon: React.ReactNode;
}

interface UserGroupTabsProps {
  activeTab: 'users' | 'groups';
  onTabChange: (tab: 'users' | 'groups') => void;
}

const tabs: Tab[] = [
  { id: 'users', label: 'Users', icon: <UserCircle className="h-4 w-4" /> },
  { id: 'groups', label: 'Groups', icon: <Users className="h-4 w-4" /> }
];

export function UserGroupTabs({ activeTab, onTabChange }: UserGroupTabsProps) {
  return (
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === tab.id
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}