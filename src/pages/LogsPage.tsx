import React, { useState } from 'react';
import {
  History,
  RefreshCw,
  Search,
  Filter,
  Calendar,
  Layers,
  ArrowUpDown,
} from 'lucide-react';
import { useHistorico } from '../api/queries';
import { EventBadge } from '../components/StatusBadge';
import { TableSkeleton, EmptyState } from '../components/LoadingSkeleton';

export const LogsPage: React.FC = () => {
  const [limite, setLimite] = useState(50);
  const [searchTerm, setSearchTerm] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<string>('ALL');

  const { data: logs, isLoading, refetch, isRefetching } = useHistorico(limite);

  // Helper to determine event origin (Physical vs Dashboard/System)
  const getOrigem = (evento: string, tagUid: string | null) => {
    const ev = (evento || '').toUpperCase();
    if (ev.includes('COMANDO') || ev === 'ABRIR_PORTA') {
      return { label: 'Dashboard', badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400' };
    }
    if (tagUid || ev.includes('ACESSO') || ev.includes('TAG')) {
      return { label: 'Físico (RFID)', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' };
    }
    return { label: 'Dispositivo ESP32', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
  };

  const filteredLogs = (logs || []).filter((log) => {
    const matchesSearch =
      (log.tag_uid || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.evento.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (eventCategoryFilter === 'ALL') return true;
    if (eventCategoryFilter === 'ACCESS') {
      return log.evento.includes('ACESSO');
    }
    if (eventCategoryFilter === 'TAGS') {
      return log.evento.includes('TAG');
    }
    if (eventCategoryFilter === 'DOOR_LOCK') {
      return (
        log.evento.includes('PORTA') ||
        log.evento.includes('TRAVA') ||
        log.evento.includes('ABERTURA')
      );
    }
    if (eventCategoryFilter === 'SYSTEM') {
      return log.evento.includes('RESET');
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Histórico de Uso e Auditoria
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Registro cronológico e imutável de leituras de cartões, acionamentos de trava e status
            de sensores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Limit Selector */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Limite:</span>
            <select
              value={limite}
              onChange={(e) => setLimite(Number(e.target.value))}
              className="bg-transparent font-semibold focus:outline-none cursor-pointer"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
            title="Atualizar histórico"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por UID ou evento..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          {[
            { id: 'ALL', label: 'Todos' },
            { id: 'ACCESS', label: 'Acessos' },
            { id: 'DOOR_LOCK', label: 'Porta & Trava' },
            { id: 'TAGS', label: 'TAGs' },
            { id: 'SYSTEM', label: 'Sistema' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setEventCategoryFilter(cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                eventCategoryFilter === cat.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : !logs || logs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Calendar className="w-7 h-7" />}
              title="Nenhum registro de auditoria"
              description="Ainda não existem eventos registrados no histórico deste armário inteligente."
            />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Nenhum evento corresponde aos filtros selecionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-6 flex items-center gap-1">
                    <ArrowUpDown className="w-3 h-3" />
                    Data e Hora
                  </th>
                  <th className="py-3 px-6">Tipo de Evento</th>
                  <th className="py-3 px-6">UID da TAG</th>
                  <th className="py-3 px-6">Origem do Acionamento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredLogs.map((log) => {
                  const origem = getOrigem(log.evento, log.tag_uid);
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 px-6 text-xs text-slate-700 dark:text-slate-300 font-mono">
                        {new Date(log.data_hora).toLocaleString('pt-BR')}
                      </td>
                      <td className="py-4 px-6">
                        <EventBadge evento={log.evento} />
                      </td>
                      <td className="py-4 px-6">
                        {log.tag_uid ? (
                          <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded">
                            {log.tag_uid}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${origem.badge}`}
                        >
                          {origem.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
