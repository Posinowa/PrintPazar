'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type ActiveTab = 'login' | 'register';

type AuthModalContextType = {
  isOpen: boolean;
  activeTab: ActiveTab;
  openModal: (tab?: ActiveTab) => void;
  closeModal: () => void;
  setTab: (tab: ActiveTab) => void;
};

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined);

export const AuthModalProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('login');

  const openModal = (tab: ActiveTab = 'login') => {
    setActiveTab(tab);
    setIsOpen(true);
  };
  const closeModal = () => setIsOpen(false);
  const setTab = (tab: ActiveTab) => setActiveTab(tab);

  return (
    <AuthModalContext.Provider value={{ isOpen, activeTab, openModal, closeModal, setTab }}>
      {children}
    </AuthModalContext.Provider>
  );
};

export const useAuthModal = () => {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used within an AuthModalProvider');
  return ctx;
};
