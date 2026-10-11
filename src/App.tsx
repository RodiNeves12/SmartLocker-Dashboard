import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useTheme } from './contexts/ThemeContext';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { TagsPage } from './pages/TagsPage';
import { LogsPage } from './pages/LogsPage';
import { Navbar } from './components/Navbar';
import { InactiveLockerModal } from './components/InactiveLockerModal';
import { Toaster } from 'sonner';

export const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'overview' | 'tags' | 'logs'>('overview');

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toaster richColors position="top-right" theme={theme} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewPage onNavigateTab={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === 'tags' && <TagsPage />}
        {activeTab === 'logs' && <LogsPage />}
      </main>

      <InactiveLockerModal />
      <Toaster richColors position="top-right" theme={theme} closeButton />
    </div>
  );
};

export default AppContent;
