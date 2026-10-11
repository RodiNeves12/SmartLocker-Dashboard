import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  TOKEN_STORAGE_KEY,
  LOCKER_ID_STORAGE_KEY,
  MAC_STORAGE_KEY,
  setSessionExpiredHandler,
  setLockerInactiveHandler,
} from '../api/client';
import { queryClient } from '../api/queryClient';
import { toast } from 'sonner';

interface AuthContextType {
  token: string | null;
  lockerId: number | null;
  macAddress: string | null;
  isAuthenticated: boolean;
  login: (token: string, lockerId: number, macAddress: string) => void;
  logout: () => void;
  inactiveModalOpen: boolean;
  inactiveModalMessage: string;
  closeInactiveModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [lockerId, setLockerId] = useState<number | null>(() => {
    const val = localStorage.getItem(LOCKER_ID_STORAGE_KEY);
    return val ? parseInt(val, 10) : null;
  });
  const [macAddress, setMacAddress] = useState<string | null>(() =>
    localStorage.getItem(MAC_STORAGE_KEY)
  );

  const [inactiveModalOpen, setInactiveModalOpen] = useState(false);
  const [inactiveModalMessage, setInactiveModalMessage] = useState('');

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(LOCKER_ID_STORAGE_KEY);
    localStorage.removeItem(MAC_STORAGE_KEY);
    queryClient.clear();
    setToken(null);
    setLockerId(null);
    setMacAddress(null);
  }, []);

  const login = (newToken: string, newLockerId: number, newMac: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(LOCKER_ID_STORAGE_KEY, newLockerId.toString());
    localStorage.setItem(MAC_STORAGE_KEY, newMac);
    setToken(newToken);
    setLockerId(newLockerId);
    setMacAddress(newMac);
  };

  useEffect(() => {
    setSessionExpiredHandler(() => {
      logout();
      toast.error('Sessão expirada ou token revogado. Por favor, conecte-se novamente.');
    });

    setLockerInactiveHandler((message: string) => {
      setInactiveModalMessage(message || 'O armário foi inativado ou resetado.');
      setInactiveModalOpen(true);
    });
  }, [logout]);

  const closeInactiveModal = () => {
    setInactiveModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        lockerId,
        macAddress,
        isAuthenticated: !!token,
        login,
        logout,
        inactiveModalOpen,
        inactiveModalMessage,
        closeInactiveModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
