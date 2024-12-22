import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
}

export function Container({ children }: ContainerProps) {
  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6">
      {children}
    </div>
  );
}