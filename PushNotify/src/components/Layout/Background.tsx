import React from 'react';

interface BackgroundProps {
  children: React.ReactNode;
}

export function Background({ children }: BackgroundProps) {
  return (
    <div className="min-h-screen w-full bg-gray-900">
      {children}
    </div>
  );
}
