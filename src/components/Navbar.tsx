import React from 'react';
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
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useMeuArmario, useSolicitarAbertura } from '../api/queries';
import { ConnectivityBadge } from './StatusBadge';
import { toast } from 'sonner';
import { extractErrorMessage } from '../api/client';
import { AxiosError } from 'axios';

interface NavbarProps {
  activeTab: 'overview' | 'tags' | 'logs';
  setActiveTab: (tab: 'overview' | 'tags' | 'logs') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { logout, macAddress } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: locker, isLoading } = useMeuArmario();
  const openMutation = useSolicitarAbertura();
  const [copiedMac, setCopiedMac] = React.useState(false);

  const handleCopyMac = (mac: string) => {
    navigator.clipboard.writeText(mac);
    setCopiedMac(true);
    setTimeout(() => setCopiedMac(false), 2000);
    toast.success('MAC copiado para a área de transferência');
  };

  const handleOpenLocker = () => {
    openMutation.mutate(undefined, {
      onSuccess: (data) => {
        toast.success(data.message || 'Comando de abertura enviado com sucesso ao armário!');
      },
      onError: (err: unknown) => {
        const error = err as AxiosError<{ detail?: unknown }>;
        const errorMsg = extractErrorMessage(
          err,
          'Erro ao enviar comando de abertura remota.'
        );
        if (error.response?.status === 409) {
          toast.error(
            errorMsg ||
              'Abertura bloqueada: verifique se o armário está online (>90s) e com a porta fechada.',
            { duration: 6000 }
          );
        } else {
          toast.error(errorMsg);
        }
      },
    });
  };

  const displayMac = locker?.mac_address || macAddress || 'MAC não vinculado';
  const displayName = locker?.nome || 'Smart Locker';

  return (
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
                      lastSeen={locker?.esp32_last_seen}
                    />
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>{displayMac}</span>
                  {locker?.mac_address && (
                    <button
                      onClick={() => handleCopyMac(locker.mac_address!)}
                      className="hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                      title="Copiar MAC"
                    >
                      {copiedMac ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Open Button & Tools */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenLocker}
              disabled={openMutation.isPending || locker?.ativo === false}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              title={locker?.ativo === false ? 'Armário inativo - abertura bloqueada' : 'Solicitar abertura remota do armário'}
            >
              {openMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando comando...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span className="hidden sm:inline">Abrir Armário Remotamente</span>
                  <span className="sm:hidden">Abrir</span>
                </>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
              title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 transition-colors"
              title="Desconectar do Armário"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 border-t border-slate-100 dark:border-slate-800 pt-1 pb-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'overview'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Visão Geral</span>
          </button>
          <button
            onClick={() => setActiveTab('tags')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'tags'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Gestão de TAGs</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'logs'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Histórico de Auditoria</span>
          </button>
        </div>
      </div>
    </header>
  );
};
