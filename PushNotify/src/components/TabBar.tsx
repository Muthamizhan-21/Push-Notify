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
  disabled = false 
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
                onClick={() => !disabled && onTabChange(id)}
                disabled={disabled}
                className={`
                  flex flex-col items-center py-3 px-4 
                  ${disabled 
                    ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' 
                    : (activeTab === id
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400')
                  }
                `}
              >
                <Icon className={`w-6 h-6 ${disabled ? 'opacity-50' : ''}`} />
                <span className="text-xs mt-1">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
