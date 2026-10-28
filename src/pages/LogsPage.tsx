// src/pages/LogsPage.tsx
// Histórico de acessos e trilha de auditoria com dicionário oficial do Manual V2

import React, { useState } from 'react';
import {
  History,
  RefreshCw,
  Search,
  Filter,
  Layers,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useHistorico } from '../api/queries';
import { EventBadge, OriginBadge } from '../components/StatusBadge';
import { TableSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { DICIONARIO_LOGS, obterDescricaoEvento } from '../types';

export const LogsPage: React.FC = () => {
  const { maquinaId } = useAuth();
  const [limite, setLimite] = useState(50);
  const [searchTerm, setSearchTerm] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<string>('ALL');

  const { data: logsResponse, isLoading, refetch, isRefetching } = useHistorico(
    maquinaId,
    limite
  );

  const logs = logsResponse?.logs || [];

  const filteredLogs = logs.filter((log) => {
    const info = DICIONARIO_LOGS[log.evento];
    const descricao = info?.descricao || '';
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch =
      (log.tag_hex || '').toLowerCase().includes(searchLower) ||
      log.evento.toLowerCase().includes(searchLower) ||
      descricao.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (eventCategoryFilter === 'ALL') return true;
    if (eventCategoryFilter === 'ACESSO') {
      return info?.categoria === 'ACESSO' || log.evento.includes('ACESSO');
    }
    if (eventCategoryFilter === 'TAGS') {
      return info?.categoria === 'TAGS' || log.evento.includes('TAG');
    }
    if (eventCategoryFilter === 'PORTA_TRAVA') {
      return (
        info?.categoria === 'PORTA_TRAVA' ||
        log.evento.includes('PORTA') ||
        log.evento.includes('TRAVA') ||
        log.evento.includes('ABERTURA')
      );
    }
    if (eventCategoryFilter === 'SISTEMA') {
      return (
        info?.categoria === 'SISTEMA' ||
        log.evento.includes('RESET') ||
        log.evento.includes('REGISTRO') ||
        log.evento.includes('DASHBOARD')
      );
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
            Histórico de Uso e Trilha de Auditoria
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Registro cronológico e imutável de eventos físicos (ESP32) e comandos remotos (Dashboard).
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
            placeholder="Buscar por UID, evento ou descrição..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          {[
            { id: 'ALL', label: 'Todos' },
            { id: 'ACESSO', label: 'Acessos Físicos' },
            { id: 'PORTA_TRAVA', label: 'Porta & Trava' },
            { id: 'TAGS', label: 'TAGs RFID' },
            { id: 'SISTEMA', label: 'Sistema & Web' },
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
        ) : filteredLogs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<History className="w-7 h-7" />}
              title="Nenhum log encontrado"
              description="Nenhum registro de auditoria corresponde aos filtros selecionados."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-5">Data / Hora</th>
                  <th className="py-3 px-5">Evento</th>
                  <th className="py-3 px-5">Descrição Operacional (Dicionário)</th>
                  <th className="py-3 px-5">TAG (Hex)</th>
                  <th className="py-3 px-5">Origem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-slate-400">#{log.id}</td>
                    <td className="py-3.5 px-5 whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium">
                      {log.data_hora}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <EventBadge evento={log.evento} />
                    </td>
                    <td className="py-3.5 px-5 text-slate-900 dark:text-white font-medium max-w-md">
                      {obterDescricaoEvento(log.evento)}
                    </td>
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-700 dark:text-slate-300">
                      {log.tag_hex ? (
                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {log.tag_hex}
                        </span>
                      ) : (
                        <span className="text-slate-400">---</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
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
