// src/pages/TagsPage.tsx
// Gestão de cartões e chaveiros RFID autorizados no armário (API v3.0.0 / Manual V2)

import React, { useState } from 'react';
import {
  KeyRound,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  Info,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTags, useRemoverTag } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { TagModal } from '../components/TagModal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { TableSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { DashboardTagItemResponse } from '../types';
import { toast } from 'sonner';

export const TagsPage: React.FC = () => {
  const { maquinaId } = useAuth();
  const { data: tags, isLoading, refetch, isRefetching } = useTags(maquinaId);
  const removerMutation = useRemoverTag(maquinaId);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<DashboardTagItemResponse | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleDeleteConfirm = () => {
    if (!tagToDelete) return;

    if (tagToDelete.tipo === 'ADMIN') {
      toast.error('A TAG Administrador Master não pode ser removida pela Dashboard.');
      setTagToDelete(null);
      return;
    }

    removerMutation.mutate(
      { tagHex: tagToDelete.tag_hex, aguardar: true },
      {
        onSuccess: (data: any) => {
          toast.success(
            data?.mensagem || `Permissão da TAG ${tagToDelete.tag_hex} revogada com sucesso no hardware!`
          );
          setTagToDelete(null);
        },
        onError: (err: unknown) => {
          const errorMsg = extractErrorMessage(err, 'Erro ao revogar o acesso da TAG.');
          toast.error(errorMsg);
          setTagToDelete(null);
        },
      }
    );
  };

  const filteredTags = (tags || []).filter((tag) =>
    tag.tag_hex.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header / Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Gestão de TAGs RFID / NFC
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Controle os cartões físicos com permissão de destravar a porta deste armário.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
            title="Atualizar lista de TAGs"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Nova TAG</span>
          </button>
        </div>
      </div>

      {/* Info Notice about Admin TAGs */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <div>
          <span className="font-semibold">Regra de Segurança do Firmware: </span>
          A TAG <span className="font-mono font-bold">ADMIN (Master)</span> foi configurada durante
          o setup presencial e possui privilégios de superusuário. Ela não pode ser revogada pela
          Dashboard.
        </div>
      </div>

      {/* Search and Table Container */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Search Toolbar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por UID Hexadecimal..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="text-xs text-slate-500">
            Total: <span className="font-semibold">{tags?.length || 0}</span> TAG(s)
          </div>
        </div>

        {/* Table Content */}
        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : !tags || tags.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<KeyRound className="w-7 h-7" />}
              title="Nenhuma TAG autorizada"
              description="Nenhum cartão RFID está vinculado a este armário no momento."
              action={
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                  Cadastrar Primeira TAG
                </button>
              }
            />
          </div>
        ) : filteredTags.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Nenhuma TAG corresponde ao filtro "{searchTerm}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-6">UID da TAG (Hex)</th>
                  <th className="py-3 px-6">Tipo / Papel</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {filteredTags.map((tag) => {
                  const isAdmin = tag.tipo === 'ADMIN';
                  return (
                    <tr
                      key={tag.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">
                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-xs">
                          {tag.tag_hex}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-sans">
                        {isAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>ADMIN (Master)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                            <span>USUÁRIO</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 font-sans">
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Autorizada</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right font-sans">
                        {isAdmin ? (
                          <span
                            className="text-[11px] text-slate-400 select-none cursor-not-allowed"
                            title="TAG Master não pode ser removida"
                          >
                            Protegida
                          </span>
                        ) : (
                          <button
                            onClick={() => setTagToDelete(tag)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                            title="Revogar permissão desta TAG"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TagModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        maquinaId={maquinaId}
      />

      <ConfirmationModal
        isOpen={!!tagToDelete}
        onClose={() => setTagToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Revogar Permissão da TAG"
        message={`Tem certeza que deseja revogar o acesso da TAG "${tagToDelete?.tag_hex}"? O comando REMOVER_TAG será enviado para remoção imediata da memória do armário.`}
        confirmText="Sim, Revogar Acesso"
        isLoading={removerMutation.isPending}
      />
    </div>
  );
};
