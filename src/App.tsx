import React, { useState, useEffect } from 'react';
import { setupIonicReact, IonApp } from '@ionic/react';
import {
  Scissors,
  Flame,
  Sliders,
  User,
  Sparkles,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthScreen } from './pages/AuthScreen';
import { Home } from './pages/Home';
import { Templates } from './pages/Templates';
import { AITools } from './pages/AITools';
import { Settings } from './pages/Settings';
import { EditorWorkspace } from './components/EditorWorkspace';
import { RewardedAdModal } from './components/RewardedAdModal';
import { ProPaywallModal } from './components/ProPaywallModal';
import { monetizationService } from './services/monetizationService';
import type { AIToolId } from './types';

// Setup Ionic React
setupIonicReact({
  mode: 'ios',
  animated: true,
});

type TabType = 'edit' | 'templates' | 'tools' | 'settings';

const getInitialTab = (): TabType => {
  if (typeof window === 'undefined') return 'edit';
  const path = window.location.pathname;
  if (path === '/templates') return 'templates';
  if (path === '/tools') return 'tools';
  if (path === '/settings' || path === '/me') return 'settings';
  return 'edit';
};

const AppContent: React.FC = () => {
  const {
    isProModalOpen,
    setIsProModalOpen,
    isAdPlaying,
    adPurpose,
    closeAdPlayer,
    toastMessage,
    isAuthenticated,
    hasSkippedAuth,
    isAuthLoaded,
    isAuthRequested,
    cancelAuth,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorInitialTool, setEditorInitialTool] = useState<AIToolId>('beat_sync');

  useEffect(() => {
    monetizationService.initialize();
  }, []);

  const navigateToTab = (tab: TabType) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
      const targetPath = tab === 'edit' ? '/' : `/${tab}`;
      if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, '', targetPath);
      }
    }
  };

  const handleAuthComplete = () => {
    setIsEditorOpen(false);
  };

  if (!isAuthLoaded) {
    return <div className="min-h-screen w-full bg-[#0e0f13]" />;
  }

  const shouldShowAuth = (!isAuthenticated && !hasSkippedAuth) || isAuthRequested;

  if (shouldShowAuth) {
    return (
      <AuthScreen
        onComplete={handleAuthComplete}
        onClose={hasSkippedAuth || isAuthRequested ? cancelAuth : undefined}
      />
    );
  }

  const handleOpenEditor = (toolId?: AIToolId) => {
    if (toolId) {
      setEditorInitialTool(toolId);
    }
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0e0f13] text-slate-100 flex flex-col justify-between font-sans">
      {/* Toast Notification Pill */}
      {toastMessage && (
        <div className="fixed top-14 inset-x-0 z-50 flex justify-center px-4 pointer-events-none animate-bounce">
          <div className="bg-slate-900/95 border border-cyan-500/50 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Main Viewport Content */}
      <div className="flex-1 w-full overflow-y-auto">
        {isEditorOpen ? (
          <EditorWorkspace
            initialToolId={editorInitialTool}
            onBack={handleCloseEditor}
          />
        ) : (
          <>
            {activeTab === 'edit' && (
              <Home
                onNavigateToEditor={handleOpenEditor}
                onNavigateToTemplates={() => navigateToTab('templates')}
              />
            )}
            {activeTab === 'templates' && (
              <Templates onNavigateToEditor={handleOpenEditor} />
            )}
            {activeTab === 'tools' && (
              <AITools onNavigateToEditor={handleOpenEditor} />
            )}
            {activeTab === 'settings' && <Settings />}
          </>
        )}
      </div>

      {/* CapCut Authentic Bottom Tab Bar */}
      {!isEditorOpen && (
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#121319]/95 backdrop-blur-xl border-t border-slate-800/80 px-3 py-2 grid grid-cols-4 items-center max-w-lg mx-auto pb-safe">
          {/* 1. Edit (CapCut Scissors Icon) */}
          <button
            onClick={() => navigateToTab('edit')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'text-cyan-400 font-extrabold'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            <Scissors className="w-5 h-5 -rotate-45" />
            <span className="text-[11px]">Edit</span>
          </button>

          {/* 2. Templates (CapCut Flame Icon) */}
          <button
            onClick={() => navigateToTab('templates')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'templates'
                ? 'text-cyan-400 font-extrabold'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            <Flame className="w-5 h-5" />
            <span className="text-[11px]">Templates</span>
          </button>

          {/* 3. Tools */}
          <button
            onClick={() => navigateToTab('tools')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'tools'
                ? 'text-cyan-400 font-extrabold'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            <Sliders className="w-5 h-5" />
            <span className="text-[11px]">Tools</span>
          </button>

          {/* 4. Me / Settings */}
          <button
            onClick={() => navigateToTab('settings')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'text-cyan-400 font-extrabold'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px]">Me</span>
          </button>
        </nav>
      )}

      {/* Global Rewarded Ad Player Simulator */}
      <RewardedAdModal
        isOpen={isAdPlaying}
        purpose={adPurpose}
        onClose={closeAdPlayer}
      />

      {/* Global Pro Subscription Paywall */}
      <ProPaywallModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <IonApp>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </IonApp>
  );
}
