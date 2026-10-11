import React, { useState } from 'react';
import { X, KeyRound, Loader2 } from 'lucide-react';
import { useCadastrarTag } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface TagModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TagModal: React.FC<TagModalProps> = ({ isOpen, onClose }) => {
  const [uid, setUid] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const cadastrarMutation = useCadastrarTag();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = uid.trim().toUpperCase();

    if (!cleanUid) {
      setErrorMsg('O UID da TAG é obrigatório e não pode ser vazio.');
      return;
    }

    setErrorMsg('');
    cadastrarMutation.mutate(
      { uid: cleanUid },
      {
        onSuccess: (data) => {
          toast.success(
            `TAG ${data.uid} autorizada com sucesso! (Tipo: ${data.tipo})`
          );
          setUid('');
          onClose();
        },
        onError: (err: unknown) => {
          const error = err as AxiosError<{ detail?: unknown }>;
          const detailStr = extractErrorMessage(err, 'Erro ao registrar TAG.');
          if (error.response?.status === 422) {
            setErrorMsg(detailStr || 'UID inválido. Preencha corretamente o campo.');
          } else if (error.response?.status === 409) {
            setErrorMsg(detailStr || 'Conflito ao registrar TAG neste armário.');
          } else {
            setErrorMsg(detailStr);
          }
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Cadastrar Nova TAG RFID
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              UID da TAG <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={uid}
              onChange={(e) => {
                setUid(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ex: A1B2C3D4 ou 12345678"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              autoFocus
            />
            {errorMsg && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errorMsg}</p>
            )}
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Insira o identificador hexadecimal ou numérico lido pelo leitor RFID/NFC.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={cadastrarMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={cadastrarMutation.isPending || !uid.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
            >
              {cadastrarMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Cadastrando...</span>
                </>
              ) : (
                <span>Cadastrar TAG</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
