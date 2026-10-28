// src/components/Navbar.tsx
// Barra superior de navegação com telemetria do armário, ações rápidas e assistente Bluetooth

import React, { useState } from 'react';
import {
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  KeyRound,
  History,
  Unlock,
  Loader2,
  Bluetooth,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useMeuArmario, useSolicitarAbertura } from '../api/queries';
import { ConnectivityBadge, FsmStateBadge } from './StatusBadge';
import { BluetoothSetupModal } from './BluetoothSetupModal';
import { toast } from 'sonner';
import { extractErrorMessage } from '../api/client';
import { AxiosError } from 'axios';

interface NavbarProps {
  activeTab: 'overview' | 'tags' | 'logs';
  setActiveTab: (tab: 'overview' | 'tags' | 'logs') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { logout, maquinaId, nomeArmario } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: locker, isLoading } = useMeuArmario(maquinaId);
  const openMutation = useSolicitarAbertura(maquinaId);
  const [isBtModalOpen, setIsBtModalOpen] = useState(false);

  const handleOpenLocker = () => {
    openMutation.mutate(
      { aguardar: true },
      {
        onSuccess: (data: any) => {
          toast.success(data?.mensagem || 'Comando de abertura confirmado pelo ESP32!');
        },
        onError: (err: unknown) => {
          const error = err as AxiosError<{ detail?: unknown }>;
          const errorMsg = extractErrorMessage(err, 'Erro ao enviar comando de abertura remota.');
          if (error.response?.status === 409) {
            toast.error(`Abertura recusada (409): ${errorMsg}`, { duration: 6000 });
          } else {
            toast.error(errorMsg);
          }
        },
      }
    );
  };

  const displayName = locker?.nome || nomeArmario || 'Smart Locker';

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Device Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    {displayName}
                  </h1>
                  {!isLoading && (
                    <ConnectivityBadge
                      online={locker?.online}
                      lastSeen={locker?.ultima_comunicacao}
                    />
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>ID Máquina: #{maquinaId || 1}</span>
                  {locker?.estado_maquina && (
                    <>
                      <span>•</span>
                      <FsmStateBadge
                        estado={locker.estado_maquina}
                        receberComando={locker.receber_comando}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Painel</span>
            </button>
            <button
              onClick={() => setActiveTab('tags')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'tags'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Gerenciar TAGs</span>
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'logs'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Histórico & Logs</span>
            </button>
          </nav>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsBtModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              title="Configurar ESP32 via Bluetooth / Serial"
            >
              <Bluetooth className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Setup BT</span>
            </button>

            <button
              onClick={handleOpenLocker}
              disabled={openMutation.isPending || !locker?.online}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
              title="Acionar trava remota"
            >
              {openMutation.isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="hidden sm:inline">Abrindo...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Destravar</span>
                </>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Alternar Tema Claro/Escuro"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Sair do Armário"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 py-1 px-3 rounded-md ${
              activeTab === 'overview'
                ? 'font-bold text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Painel</span>
          </button>
          <button
            onClick={() => setActiveTab('tags')}
            className={`flex items-center gap-1.5 py-1 px-3 rounded-md ${
              activeTab === 'tags'
                ? 'font-bold text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>TAGs</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 py-1 px-3 rounded-md ${
              activeTab === 'logs'
                ? 'font-bold text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Logs</span>
          </button>
        </div>
      </div>
    </header>

    <BluetoothSetupModal
      isOpen={isBtModalOpen}
      onClose={() => setIsBtModalOpen(false)}
    />
  </>
);
};
