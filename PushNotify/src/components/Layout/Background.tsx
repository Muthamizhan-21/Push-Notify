import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface BackgroundProps {
  children: React.ReactNode;
}

export function Background({ children }: BackgroundProps) {
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen w-full ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {children}
    </div>
  );
}
