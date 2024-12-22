import React from 'react';

interface ScrollableContentProps {
  children: React.ReactNode;
}

export function ScrollableContent({ children }: ScrollableContentProps) {
  return (
    <div className="flex-1 overflow-y-auto scrollbar-hide">
      {children}
    </div>
  );
}