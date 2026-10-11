import React, { useState } from 'react';
import {
  KeyRound,
  Plus,
  Trash2,
  ShieldAlert,
  Search,
  RefreshCw,
  Info,
  Clock,
} from 'lucide-react';
import { useTags, useRemoverTag, useHistorico } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { TagModal } from '../components/TagModal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { TableSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { TagItem } from '../types';
import { toast } from 'sonner';

export const TagsPage: React.FC = () => {
  const { data: tags, isLoading, refetch, isRefetching } = useTags();
  const { data: logs } = useHistorico(100);
  const removerMutation = useRemoverTag();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<TagItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleDeleteConfirm = () => {
    if (!tagToDelete) return;

    if (tagToDelete.tipo === 'ADMIN') {
      toast.error('TAGs do tipo ADMIN são globais e não podem ser removidas pela Dashboard.');
      setTagToDelete(null);
      return;
    }

    removerMutation.mutate(tagToDelete.uid, {
      onSuccess: () => {
        toast.success(`Acesso da TAG ${tagToDelete.uid} revogado com sucesso.`);
        setTagToDelete(null);
      },
      onError: (err: unknown) => {
        const errorMsg = extractErrorMessage(err, 'Erro ao revogar o acesso da TAG.');
        toast.error(errorMsg);
        setTagToDelete(null);
      },
    });
  };

  const filteredTags = (tags || []).filter((tag) =>
    tag.uid.toLowerCase().includes(searchTerm.toLowerCase())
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
            Controle quais cartões e chaveiros físicos possuem permissão de abertura neste armário.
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-sm transition-all"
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
          <span className="font-semibold">Regra de Segurança: </span>
          TAGs do tipo <span className="font-mono font-bold">ADMIN</span> possuem privilégios de
          superusuário do sistema. Elas não podem ser revogadas individualmente pela Dashboard e
          permanecem ativas em todos os armários.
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
              placeholder="Buscar por UID..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              description="Nenhum cartão ou chaveiro RFID está vinculado a este armário no momento."
              action={
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                  Cadastrar Primeira TAG
                </button>
              }
            />
          </div>
        ) : filteredTags.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Nenhuma TAG corresponde ao filtro "{searchTerm}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-6">UID da TAG</th>
                  <th className="py-3 px-6">Tipo / Papel</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Último Acesso / Histórico</th>
                  <th className="py-3 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredTags.map((tag) => {
                  const isAdmin = tag.tipo === 'ADMIN';
                  const lastLog = logs?.find((l) => l.tag_uid === tag.uid);
                  return (
                    <tr
                      key={tag.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-4 px-6 font-mono font-medium text-slate-900 dark:text-white">
                        <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                          {tag.uid}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {isAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                            <ShieldAlert className="w-3 h-3" />
                            ADMIN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                            USUÁRIO
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                          {tag.ativa ? 'Autorizada' : 'Inativa'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400">
                        {lastLog ? (
                          <span className="flex items-center gap-1.5 font-mono" title={`Evento: ${lastLog.evento}`}>
                            <Clock className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                            {new Date(lastLog.data_hora).toLocaleString('pt-BR')}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {isAdmin ? (
                          <span
                            className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 cursor-not-allowed bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md"
                            title="TAGs do tipo ADMIN são mestres globais e não podem ser revogadas"
                          >
                            Protegido (ADMIN)
                          </span>
                        ) : (
                          <button
                            onClick={() => setTagToDelete(tag)}
                            className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                            title={`Revogar acesso da TAG ${tag.uid}`}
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

      {/* Tag Registration Modal */}
      <TagModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* Confirmation Modal for TAG Deletion */}
      <ConfirmationModal
        isOpen={!!tagToDelete}
        title="Revogar Acesso da TAG"
        message={`Deseja realmente revogar a autorização da TAG com UID "${tagToDelete?.uid}" para este armário? O portador da TAG não poderá mais abri-lo fisicamente.`}
        confirmText="Revogar Acesso"
        cancelText="Cancelar"
        isDestructive={true}
        isLoading={removerMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setTagToDelete(null)}
      />
    </div>
  );
};
