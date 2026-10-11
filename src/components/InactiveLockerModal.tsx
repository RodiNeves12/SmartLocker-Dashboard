import React from 'react';
import { AlertOctagon, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const InactiveLockerModal: React.FC = () => {
  const { inactiveModalOpen, inactiveModalMessage, closeInactiveModal, logout } = useAuth();

  if (!inactiveModalOpen) return null;

  const handleLogout = () => {
    closeInactiveModal();
    logout();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 dark:border-rose-900/60 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 flex-shrink-0">
            <AlertOctagon className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Armário Inativo ou Desconectado
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {inactiveModalMessage ||
                'O armário inteligente encontra-se inativo, resetado ou com comunicação bloqueada.'}
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Operações de abertura e gerenciamento estão temporariamente bloqueadas para este
              dispositivo.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={closeInactiveModal}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Entendido
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Reconectar
          </button>
        </div>
      </div>
    </div>
  );
};
