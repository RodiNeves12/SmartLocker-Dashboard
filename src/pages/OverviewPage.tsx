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
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  AlertTriangle,
  AlertOctagon,
  X,
} from 'lucide-react';
import { useMeuArmario, useSolicitarAbertura, useTags, useHistorico } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { ConnectivityBadge, EventBadge } from '../components/StatusBadge';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface OverviewPageProps {
  onNavigateTab: (tab: 'tags' | 'logs') => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigateTab }) => {
  const { data: locker, isLoading: isLoadingLocker, refetch: refetchLocker } = useMeuArmario();
  const { data: tags, isLoading: isLoadingTags } = useTags();
  const { data: logs, isLoading: isLoadingLogs } = useHistorico(5);
  const openMutation = useSolicitarAbertura();
  const [openAlert, setOpenAlert] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const handleOpenLocker = () => {
    setOpenAlert(null);
    openMutation.mutate(undefined, {
      onSuccess: (data) => {
        toast.success(data.message || 'Comando de abertura enviado com sucesso ao ESP32!');
      },
      onError: (err: unknown) => {
        const error = err as AxiosError<{ detail?: unknown }>;
        const rawDetail = extractErrorMessage(err, 'Erro ao processar solicitação de abertura.');

        if (error.response?.status === 409) {
          const lower = rawDetail.toLowerCase();
          let friendlyTitle = 'Abertura Remota Bloqueada (HTTP 409)';
          let friendlyMsg = rawDetail;

          if (lower.includes('comunicação') || lower.includes('presença') || lower.includes('sem sinal') || lower.includes('esp32')) {
            friendlyTitle = 'Armário Sem Sinal (>90s Offline)';
            friendlyMsg =
              'O ESP32 não enviou sinal recente à API nos últimos 90 segundos. A abertura remota foi bloqueada por segurança até que o dispositivo restabeleça a conexão Wi-Fi.';
          } else if (lower.includes('porta') || lower.includes('fechada')) {
            friendlyTitle = 'Porta Já Aberta';
            friendlyMsg =
              'O sensor magnético indica que a porta física do armário já está aberta. Feche a porta para poder acionar a trava novamente.';
          } else if (lower.includes('trava')) {
            friendlyTitle = 'Trava Já Destrancada';
            friendlyMsg =
              'O mecanismo de trava já se encontra no estado aberto. O armário está liberado.';
          } else if (lower.includes('desativado') || lower.includes('inativo')) {
            friendlyTitle = 'Armário Desativado';
            friendlyMsg =
              'Este armário está desativado no sistema. Contate o administrador para reativação.';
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
    });
  };

  const isDoorClosed = locker?.porta_fechada !== false;
  const isLockOpen = locker?.trava_aberta === true;
  const isOnline = !!locker?.online;

  return (
    <div className="space-y-6">
      {/* Hero / Quick Action Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Radio className="w-4 h-4 animate-pulse text-indigo-400" />
              <span>Painel de Controle em Tempo Real</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {locker?.nome || 'Smart Locker'}
            </h2>
            <p className="mt-2 text-sm text-indigo-100/80 leading-relaxed">
              Monitore a telemetria do armário físico, gerencie permissões de TAGs RFID e execute
              ações remotas instantaneamente.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleOpenLocker}
              disabled={openMutation.isPending || locker?.ativo === false}
              className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl text-base font-bold text-indigo-900 bg-white hover:bg-indigo-50 active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-900"
              title={
                locker?.ativo === false
                  ? 'Armário inativo - abertura bloqueada'
                  : 'Abrir Armário Remotamente'
              }
            >
              {openMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-700" />
                  <span>Enviando comando...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-5 h-5 text-indigo-700" />
                  <span>
                    {locker?.ativo === false
                      ? 'Armário Inativo (Bloqueado)'
                      : 'Abrir Armário Remotamente'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
      </div>

      {/* Inactive Locker Warning Banner */}
      {locker?.ativo === false && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl p-4 flex items-start gap-3 text-rose-800 dark:text-rose-200">
          <AlertOctagon className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div>
            <h4 className="font-bold text-sm">Armário Inativo no Sistema</h4>
            <p className="text-xs mt-0.5 text-rose-700 dark:text-rose-300">
              Este armário inteligente encontra-se desativado. As operações de abertura remota e gerenciamento estão bloqueadas até que o armário seja reativado pelo administrador.
            </p>
          </div>
        </div>
      )}

      {/* Friendly Visual 409 Opening Alert */}
      {openAlert && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl p-4 flex items-start justify-between gap-3 text-amber-900 dark:text-amber-200 animate-in fade-in">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <h4 className="font-bold text-sm">{openAlert.title}</h4>
              <p className="text-xs mt-1 text-amber-800 dark:text-amber-300 leading-relaxed">
                {openAlert.message}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpenAlert(null)}
            className="p-1 text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
            title="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Real-time Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Conectividade */}
        {isLoadingLocker ? (
          <CardSkeleton />
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Conectividade Wi-Fi</span>
                <ConnectivityBadge online={isOnline} lastSeen={locker?.esp32_last_seen} />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {isOnline ? 'ESP32 Conectado' : 'Sem Sinal do ESP32'}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {locker?.esp32_last_seen
                  ? `Visto em: ${new Date(locker.esp32_last_seen).toLocaleTimeString('pt-BR')}`
                  : 'Nenhum sinal registrado'}
              </span>
            </div>
          </div>
        )}

        {/* Sensor de Porta */}
        {isLoadingLocker ? (
          <CardSkeleton />
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Sensor de Fim de Curso</span>
                {isDoorClosed ? (
                  <DoorClosed className="w-4 h-4 text-emerald-500" />
                ) : (
                  <DoorOpen className="w-4 h-4 text-amber-500 animate-bounce" />
                )}
              </div>
              <div className="mt-3">
                <span
                  className={`text-xl font-bold ${
                    isDoorClosed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {isDoorClosed ? 'Porta Fechada' : 'Porta Aberta'}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              {isDoorClosed ? 'Contatos magnéticos alinhados' : 'Atenção: armário aberto fisicamente'}
            </div>
          </div>
        )}

        {/* Solenoide / Trava */}
        {isLoadingLocker ? (
          <CardSkeleton />
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Estado da Trava</span>
                {isLockOpen ? (
                  <Unlock className="w-4 h-4 text-blue-500" />
                ) : (
                  <Lock className="w-4 h-4 text-emerald-500" />
                )}
              </div>
              <div className="mt-3">
                <span
                  className={`text-xl font-bold ${
                    isLockOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {isLockOpen ? 'Trava Aberta' : 'Trancado com Sucesso'}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              {isLockOpen ? 'Pino retrátil liberado' : 'Mecanismo travado em repouso'}
            </div>
          </div>
        )}

        {/* TAGs Autorizadas */}
        {isLoadingTags ? (
          <CardSkeleton />
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>TAGs Ativas</span>
                <KeyRound className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {tags?.length || 0}
                </span>
                <span className="text-xs text-slate-500">autorizada(s)</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-500 dark:text-slate-400">Administração de chaves</span>
              <button
                onClick={() => onNavigateTab('tags')}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-0.5"
              >
                Gerenciar <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grid: Armário Details & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Locker Hardware & Security specs */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Identificação do Dispositivo
            </h3>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs text-slate-400 block uppercase font-medium">Nome</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {locker?.nome || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase font-medium">MAC Address</span>
              <span className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {locker?.mac_address || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase font-medium">ID Interno</span>
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                #{locker?.locker_id}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase font-medium">UUID do Locker</span>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 break-all">
                {locker?.identificador || '—'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block uppercase font-medium">Status no Banco</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {locker?.ativo ? 'Ativo e Operacional' : 'Desativado'}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => refetchLocker()}
              className="w-full text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 text-center py-1 transition-colors"
            >
              Atualizar dados da máquina
            </button>
          </div>
        </div>

        {/* Recent Audit Logs Feed */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Últimos Eventos de Auditoria
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab('logs')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Ver todos <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {isLoadingLogs ? (
                <div className="py-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-600 mb-2" />
                  <p className="text-xs text-slate-400">Carregando histórico recente...</p>
                </div>
              ) : !logs || logs.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-sm">
                  Nenhum evento registrado recentemente.
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <EventBadge evento={log.evento} />
                      {log.tag_uid && (
                        <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">
                          {log.tag_uid}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(log.data_hora).toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
