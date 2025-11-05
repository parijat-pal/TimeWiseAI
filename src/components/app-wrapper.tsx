import React from 'react';

export function AppWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background text-foreground">
      {children}
    </div>
  );
}
