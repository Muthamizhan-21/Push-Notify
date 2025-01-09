import React from 'react';
import { Bell, Users, Group, Settings, LucideIcon } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
}

export interface TabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: Tab[];
  disabled?: boolean;
  isSubscribed?: boolean;
}

// Map of tab IDs to their corresponding icons
const tabIcons: Record<string, LucideIcon> = {
  notifications: Bell,
  users: Users,
  groups: Group,
  settings: Settings
};

export function TabBar({ 
  activeTab, 
  onTabChange, 
  tabs, 
  disabled = false,
  isSubscribed = false
}: TabBarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex justify-around">
          {tabs.map(({ id, label }) => {
            const Icon = tabIcons[id];
            return (
              <button
                key={id}
                onClick={() => {
                  if (!disabled && (isSubscribed || id === 'notifications')) {
                    onTabChange(id);
                  }
                }}
                disabled={disabled || (!isSubscribed && id !== 'notifications')}
                className={`
                  flex flex-col items-center py-3 px-4 
                  ${(disabled || (!isSubscribed && id !== 'notifications'))
                    ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50' 
                    : (activeTab === id
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400')
                  }
                `}
              >
                <Icon className={`w-6 h-6 ${(disabled || (!isSubscribed && id !== 'notifications')) ? 'opacity-30' : ''}`} />
                <span className="text-xs mt-1">
                  {label}
                  {!isSubscribed && id !== 'notifications' && (
                    <span className="ml-1 text-red-500">🔒</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
