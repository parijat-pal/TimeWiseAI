import React from 'react';

export function MainContent({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 flex flex-col h-screen overflow-hidden">
      {children}
    </main>
  );
}
