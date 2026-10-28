// src/components/StatusBadge.tsx
// Badges contextuais de status físico, conectividade, FSM e eventos do histórico (Manual V2)

import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Lock,
  Unlock,
  Wifi,
  WifiOff,
  Cpu,
  Monitor,
  Radio,
} from 'lucide-react';
import { DICIONARIO_LOGS, OrigemLog } from '../types';

export const ConnectivityBadge: React.FC<{ online?: boolean; lastSeen?: string | null }> = ({
  online,
  lastSeen,
}) => {
  const isOnline = !!online;
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
        isOnline
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800'
      }`}
      title={lastSeen ? `Última comunicação: ${lastSeen}` : 'Sem sinal registrado'}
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
          <span>Online (&le;90s)</span>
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
        isLocked
          ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
      }`}
    >
      {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
      {isLocked ? 'Trancado' : 'Destrancado'}
    </span>
  );
};

export const FsmStateBadge: React.FC<{ estado?: string; receberComando?: boolean }> = ({
  estado = 'ESTADO_PADRAO',
  receberComando = true,
}) => {
  let cor = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
  let rotulo = estado;

  if (estado === 'ESTADO_PADRAO') {
    cor = 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300';
    rotulo = 'Modo Padrão (Pronto)';
  } else if (estado === 'ESTADO_TRAVA_ABERTA') {
    cor = 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300';
    rotulo = 'Trava Aberta';
  } else if (estado.includes('BLUETOOTH')) {
    cor = 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300';
    rotulo = 'Modo Setup Bluetooth';
  } else if (estado.includes('LER_NOVA_TAG')) {
    cor = 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
    rotulo = 'Escuta RFID Remota';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${cor}`}>
      <Radio className="w-3 h-3 animate-pulse" />
      <span>{rotulo}</span>
      {!receberComando && (
        <span className="text-[10px] text-rose-500 font-bold">(Ocupado)</span>
      )}
    </span>
  );
};

export const OriginBadge: React.FC<{ origem?: OrigemLog | string }> = ({ origem }) => {
  const isEsp = (origem || '').toUpperCase() === 'ESP32';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
        isEsp
          ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
      }`}
    >
      {isEsp ? <Cpu className="w-3 h-3 text-slate-500" /> : <Monitor className="w-3 h-3 text-indigo-500" />}
      <span>{isEsp ? 'ESP32 (Hardware)' : 'Dashboard (Web)'}</span>
    </span>
  );
};

export const EventBadge: React.FC<{ evento: string }> = ({ evento }) => {
  const info = DICIONARIO_LOGS[evento];
  const tipoBadge = info?.tipoBadge || 'neutro';

  let estilo = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
  let Icone = AlertCircle;

  if (tipoBadge === 'sucesso') {
    estilo = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300';
    Icone = CheckCircle2;
  } else if (tipoBadge === 'erro') {
    estilo = 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300';
    Icone = XCircle;
  } else if (tipoBadge === 'alerta') {
    estilo = 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300';
    Icone = AlertCircle;
  } else if (tipoBadge === 'neutro') {
    estilo = 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300';
    Icone = Radio;
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${estilo}`}>
      <Icone className="w-3 h-3" />
      <span>{evento}</span>
    </span>
  );
};
