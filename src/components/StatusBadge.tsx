import React from 'react';
import { CheckCircle2, XCircle, AlertCircle, Lock, Unlock, Wifi, WifiOff } from 'lucide-react';
import { LogEvento } from '../types';

interface ConnectivityBadgeProps {
  online?: boolean;
  lastSeen?: string | null;
}

export const ConnectivityBadge: React.FC<ConnectivityBadgeProps> = ({ online, lastSeen }) => {
  const isOnline = !!online;
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
        isOnline
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800'
      }`}
      title={lastSeen ? `Último contato: ${new Date(lastSeen).toLocaleString('pt-BR')}` : undefined}
    >
      <span className="relative flex h-2 w-2">
        {isOnline && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            isOnline ? 'bg-emerald-500' : 'bg-rose-500'
          }`}
        ></span>
      </span>
      {isOnline ? (
        <>
          <Wifi className="w-3.5 h-3.5" />
          <span>Online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline</span>
        </>
      )}
    </div>
  );
};

export const DoorBadge: React.FC<{ portaFechada?: boolean }> = ({ portaFechada }) => {
  const isClosed = portaFechada !== false;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${
        isClosed
          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
      }`}
    >
      {isClosed ? 'Porta Fechada' : 'Porta Aberta'}
    </span>
  );
};

export const LockBadge: React.FC<{ travaAberta?: boolean }> = ({ travaAberta }) => {
  const isLocked = !travaAberta;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${
        isLocked
          ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
      }`}
    >
      {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
      {isLocked ? 'Trancado' : 'Destrancado'}
    </span>
  );
};

export const EventBadge: React.FC<{ evento: LogEvento }> = ({ evento }) => {
  const ev = (evento || '').toUpperCase();

  // Verde: ACESSO_AUTORIZADO, TAG_CADASTRADA
  if (ev === 'ACESSO_AUTORIZADO' || ev === 'TAG_CADASTRADA' || ev === 'TAG_ADMIN_CADASTRADA' || ev === 'TAG_REATIVADA') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
        <CheckCircle2 className="w-3 h-3" />
        {ev.replace(/_/g, ' ')}
      </span>
    );
  }

  // Vermelho: ACESSO_NEGADO, TAG_NEGADA, RESET_SISTEMA, RESET_FABRICA, TAG_DESATIVADA
  if (ev === 'ACESSO_NEGADO' || ev === 'TAG_NEGADA' || ev === 'RESET_SISTEMA' || ev === 'RESET_FABRICA' || ev === 'TAG_DESATIVADA') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300">
        <XCircle className="w-3 h-3" />
        {ev.replace(/_/g, ' ')}
      </span>
    );
  }

  // Azul/Amarelo: PORTA_ABERTA, PORTA_FECHADA, COMANDO_ABERTURA, TRAVA_ABERTA, TRAVA_FECHADA
  if (ev === 'PORTA_ABERTA' || ev === 'TRAVA_ABERTA') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
        <AlertCircle className="w-3 h-3" />
        {ev.replace(/_/g, ' ')}
      </span>
    );
  }

  if (ev === 'PORTA_FECHADA' || ev === 'TRAVA_FECHADA' || ev === 'COMANDO_ABERTURA' || ev === 'ABRIR_PORTA') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
        <CheckCircle2 className="w-3 h-3" />
        {ev.replace(/_/g, ' ')}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
      {ev.replace(/_/g, ' ')}
    </span>
  );
};
