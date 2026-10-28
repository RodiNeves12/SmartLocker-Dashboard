// src/pages/OverviewPage.tsx
// Painel principal de controle e telemetria em tempo real do armário (API v3.0.0 / Manual V2)

import React, { useState } from 'react';
import {
  Unlock,
  KeyRound,
  History,
  DoorClosed,
  DoorOpen,
  Lock,
  Loader2,
  Radio,
  ArrowRight,
  AlertTriangle,
  Wifi,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMeuArmario, useSolicitarAbertura, useTags, useHistorico } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { EventBadge, OriginBadge } from '../components/StatusBadge';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface OverviewPageProps {
  onNavigateTab: (tab: 'tags' | 'logs') => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigateTab }) => {
  const { maquinaId, nomeArmario } = useAuth();
  const { data: locker } = useMeuArmario(maquinaId);
  const { data: tags } = useTags(maquinaId);
  const { data: logsData, isLoading: isLoadingLogs } = useHistorico(maquinaId, 5);
  const openMutation = useSolicitarAbertura(maquinaId);

  const [openAlert, setOpenAlert] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const handleOpenLocker = () => {
    setOpenAlert(null);
    openMutation.mutate(
      { aguardar: true },
      {
        onSuccess: (data: any) => {
          toast.success(data?.mensagem || 'Comando de abertura confirmado pelo hardware!');
        },
        onError: (err: unknown) => {
          const error = err as AxiosError<{ detail?: unknown }>;
          const rawDetail = extractErrorMessage(err, 'Erro ao processar solicitação de abertura.');

          if (error.response?.status === 409) {
            const lower = rawDetail.toLowerCase();
            let friendlyTitle = 'Abertura Remota Bloqueada (HTTP 409)';
            let friendlyMsg = rawDetail;

            if (lower.includes('offline') || lower.includes('90') || lower.includes('comunicação')) {
              friendlyTitle = 'Armário Sem Sinal (>90s Offline)';
              friendlyMsg =
                'O ESP32 não enviou sinal recente à API nos últimos 90 segundos. A abertura foi bloqueada até que o dispositivo restabeleça a conexão Wi-Fi.';
            } else if (lower.includes('porta') || lower.includes('aberta')) {
              friendlyTitle = 'Porta Já Aberta';
              friendlyMsg =
                'O sensor magnético fim de curso indica que a porta física já está aberta. Feche a porta para poder acionar a trava novamente.';
            } else if (lower.includes('trava')) {
              friendlyTitle = 'Trava Já Destrancada';
              friendlyMsg =
                'O solenoide já se encontra na posição de trava recuada/aberta.';
            } else if (lower.includes('modo')) {
              friendlyTitle = 'Modo Local Bloqueante';
              friendlyMsg = rawDetail;
            }

            setOpenAlert({
              title: friendlyTitle,
              message: friendlyMsg,
            });

            toast.error(friendlyTitle + ': ' + friendlyMsg, { duration: 7000 });
          } else {
            toast.error(rawDetail);
          }
        },
      }
    );
  };

  const isDoorClosed = locker?.porta_fechada !== false;
  const isLockOpen = locker?.trava_aberta === true;
  const isOnline = !!locker?.online;
  const recentLogs = logsData?.logs || [];

  return (
    <div className="space-y-6">
      {/* Hero / Quick Action Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Radio className="w-4 h-4 animate-pulse text-indigo-400" />
              <span>Painel de Controle em Tempo Real (API v3.0.0)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {locker?.nome || nomeArmario || 'Smart Locker'}
            </h2>
            <p className="mt-2 text-sm text-indigo-100/80 leading-relaxed">
              Monitore a telemetria dos sensores físicos, gerencie TAGs autorizadas e envie comandos
              remotos de abertura e captura presencial via RFID.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleOpenLocker}
              disabled={openMutation.isPending || !isOnline}
              className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl text-base font-bold text-indigo-900 bg-white hover:bg-indigo-50 active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-900"
              title={!isOnline ? 'Armário Offline (>90s)' : 'Abrir Armário Remotamente'}
            >
              {openMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-700" />
                  <span>Enviando & Confirmando...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-5 h-5 text-indigo-700" />
                  <span>{!isOnline ? 'Armário Offline (Bloqueado)' : 'Abrir Armário Remotamente'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
      </div>

      {/* Friendly Visual 409 Opening Alert */}
      {openAlert && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl p-4 flex items-start justify-between gap-3 text-amber-900 dark:text-amber-200 animate-in fade-in">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <h4 className="font-bold text-sm">{openAlert.title}</h4>
              <p className="text-xs mt-0.5 text-amber-800 dark:text-amber-300 leading-relaxed">
                {openAlert.message}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpenAlert(null)}
            className="p-1 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Conectividade / Heartbeat */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Conexão Wi-Fi
            </span>
            <div className={`p-2 rounded-lg ${isOnline ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60'}`}>
              <Wifi className="w-5 h-5" />
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">
            {isOnline ? 'Dispositivo Online' : 'Dispositivo Offline'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {locker?.ultima_comunicacao
              ? `Último sinal: ${locker.ultima_comunicacao}`
              : 'Nenhum sinal recebido'}
          </p>
        </div>

        {/* Card 2: Sensor Fim de Curso da Porta */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sensor de Porta
            </span>
            <div className={`p-2 rounded-lg ${isDoorClosed ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60'}`}>
              {isDoorClosed ? <DoorClosed className="w-5 h-5" /> : <DoorOpen className="w-5 h-5" />}
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">
            {isDoorClosed ? 'Porta Fechada' : 'Porta Aberta'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isDoorClosed ? 'Contato seco encostado' : 'Afastamento detectado'}
          </p>
        </div>

        {/* Card 3: Solenoide da Trava */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Trava Elétrica
            </span>
            <div className={`p-2 rounded-lg ${isLockOpen ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>
              {isLockOpen ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">
            {isLockOpen ? 'Destrancado' : 'Trancado'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isLockOpen ? 'Relé 12V acionado' : 'Lingueta na posição de repouso'}
          </p>
        </div>

        {/* Card 4: FSM e TAGs Autorizadas */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              TAGs Ativas
            </span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60">
              <KeyRound className="w-5 h-5" />
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">
            {tags?.length ?? 0} TAG(s)
          </div>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 font-semibold cursor-pointer hover:underline" onClick={() => onNavigateTab('tags')}>
            Ver lista de cartões &rarr;
          </p>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Últimas Ocorrências Registradas
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab('logs')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>Ver histórico completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoadingLogs ? (
          <div className="py-8 text-center text-xs text-slate-400">Carregando eventos...</div>
        ) : recentLogs.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Nenhum evento registrado ainda para este armário.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Data / Hora</th>
                  <th className="py-2.5 px-4">Evento</th>
                  <th className="py-2.5 px-4">TAG (Hex)</th>
                  <th className="py-2.5 px-4">Origem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-sans text-slate-500">{log.data_hora}</td>
                    <td className="py-2.5 px-4 font-sans">
                      <EventBadge evento={log.evento} />
                    </td>
                    <td className="py-2.5 px-4">{log.tag_hex || '---'}</td>
                    <td className="py-2.5 px-4 font-sans">
                      <OriginBadge origem={log.origem} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
