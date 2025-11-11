// context/RefreshContext.tsx
import React, { createContext, useContext } from 'react';

// Define the type for the context value
interface RefreshContextType {
  triggerRefresh: () => void;
}

// Create the context with a default (empty) value
const RefreshContext = createContext<RefreshContextType | undefined>(undefined);

// Custom hook to consume the context
export const useRefresh = () => {
  const context = useContext(RefreshContext);
  if (context === undefined) {
    throw new Error('useRefresh must be used within a RefreshProvider');
  }
  return context;
};

// Provider component
interface RefreshProviderProps {
  children: React.ReactNode;
  refreshFunction: () => void;
}

export const RefreshProvider: React.FC<RefreshProviderProps> = ({ children, refreshFunction }) => {
  const value = { triggerRefresh: refreshFunction };
  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>;
};