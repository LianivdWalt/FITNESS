import React from 'react';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-paddock-dark">
      <main className="pb-20 max-w-2xl mx-auto px-4 pt-6">{children}</main>
      <BottomNav />
    </div>
  );
};
