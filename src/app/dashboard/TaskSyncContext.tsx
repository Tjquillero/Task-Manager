'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export interface TaskSyncContextType {
  reloadFlag: boolean;
  triggerReload: () => void;
}

export const TaskSyncContext = createContext<TaskSyncContextType | undefined>(
  undefined
);

export const useTaskSync = () => {
  const context = useContext(TaskSyncContext);
  if (!context) {
    throw new Error('useTaskSync debe ser usado dentro de un TaskSyncProvider');
  }
  return context;
};

export const TaskSyncProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [reloadFlag, setReloadFlag] = useState(false);

  const triggerReload = useCallback(() => {
    setReloadFlag((prev) => !prev);
  }, []);

  return (
    <TaskSyncContext.Provider value={{ reloadFlag, triggerReload }}>
      {children}
    </TaskSyncContext.Provider>
  );
};
