'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-full">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-h-full overflow-auto lg:ml-0">
        {/* Pass toggle fn via context-like prop injection via cloneElement or just let children handle it */}
        <main className="flex-1">
          {/* Inject the menu toggle into page header by using a global store or just expose it via a context */}
          <MenuContext.Provider value={() => setSidebarOpen(v => !v)}>
            {children}
          </MenuContext.Provider>
        </main>
      </div>
    </div>
  );
}

import { createContext, useContext } from 'react';

export const MenuContext = createContext<() => void>(() => {});

export function useMenuToggle() {
  return useContext(MenuContext);
}
