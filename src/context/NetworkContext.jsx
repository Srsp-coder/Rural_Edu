import React, { createContext, useContext, useState, useEffect } from 'react';
import { syncService } from '../services/syncService';

const NetworkContext = createContext();

export const NetworkProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isManualOffline, setIsManualOffline] = useState(false);
  const [syncStatus, setSyncStatus] = useState(syncService.getSyncStatus());

  useEffect(() => {
    const handleOnline = () => {
      if (!isManualOffline) {
        setIsOnline(true);
        // Automatically sync pending SQLite records when online reconnects!
        syncService.autoSync(true);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribeSync = syncService.subscribe((status) => {
      setSyncStatus(status);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribeSync();
    };
  }, [isManualOffline]);

  const toggleManualOffline = () => {
    setIsManualOffline(prev => {
      const nextState = !prev;
      if (nextState) {
        setIsOnline(false);
      } else {
        const actualOnline = navigator.onLine;
        setIsOnline(actualOnline);
        if (actualOnline) {
          syncService.autoSync(true);
        }
      }
      return nextState;
    });
  };

  const triggerManualSync = async () => {
    return await syncService.syncNow(isOnline);
  };

  return (
    <NetworkContext.Provider
      value={{
        isOnline,
        isManualOffline,
        toggleManualOffline,
        syncStatus,
        triggerManualSync
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
