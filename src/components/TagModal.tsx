// src/components/TagModal.tsx
// Modal para cadastro de novas TAGs com suporte a digitação manual e Leitura Remota no ESP32

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, KeyRound, Loader2, Radio, Edit3 } from 'lucide-react';
import { useCadastrarTag, useSolicitarLeituraRemota } from '../api/queries';
import { extractErrorMessage } from '../api/client';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface TagModalProps {
  isOpen: boolean;
  onClose: () => void;
  maquinaId: number | null;
}

export const TagModal: React.FC<TagModalProps> = ({ isOpen, onClose, maquinaId }) => {
  const [tab, setTab] = useState<'manual' | 'remoto'>('manual');
  const [tagHex, setTagHex] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const cadastrarMutation = useCadastrarTag(maquinaId);
  const leituraRemotaMutation = useSolicitarLeituraRemota(maquinaId);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = tagHex.trim().toUpperCase();

    if (!cleanTag) {
      setErrorMsg('O UID da TAG é obrigatório.');
      return;
    }

    if (!/^[0-9A-F]+$/.test(cleanTag)) {
      setErrorMsg('O UID deve conter apenas caracteres hexadecimais válidos (0-9, A-F).');
      return;
    }

    setErrorMsg('');
    cadastrarMutation.mutate(
      { tagHex: cleanTag, aguardar: true },
      {
        onSuccess: () => {
          toast.success(`TAG ${cleanTag} enviada e autorizada no armário!`);
          setTagHex('');
          onClose();
        },
        onError: (err: unknown) => {
          const error = err as AxiosError<{ detail?: unknown }>;
          const detailStr = extractErrorMessage(err, 'Erro ao registrar TAG.');
          if (error.response?.status === 409) {
            setErrorMsg(detailStr || 'TAG já cadastrada ou armário indisponível.');
          } else {
            setErrorMsg(detailStr);
          }
        },
      }
    );
  };

  const handleLeituraRemota = () => {
    setErrorMsg('');
    leituraRemotaMutation.mutate(undefined, {
      onSuccess: (data: any) => {
        const uidCapturado = data.tag_hex || 'Lida';
        toast.success(`TAG ${uidCapturado} capturada pelo leitor do armário e autorizada com sucesso!`);
        onClose();
      },
      onError: (err: unknown) => {
        const errorMsg = extractErrorMessage(
          err,
          'Tempo limite esgotado sem leitura de TAG no leitor do armário.'
        );
        setErrorMsg(errorMsg);
        toast.error(errorMsg);
      },
    });
  };

  return createPortal(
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
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cadastrar Nova TAG RFID / NFC
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl my-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              tab === 'manual'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Digitação / NFC Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('remoto')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              tab === 'remoto'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Leitor do Armário (ESP32)</span>
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* MODO 1: Digitação Manual */}
        {tab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                UID da TAG (Hexadecimal) *
              </label>
              <input
                type="text"
                value={tagHex}
                onChange={(e) => {
                  setTagHex(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Ex: 55667788 ou A1B2C3D4"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Insira o código hexadecimal lido no smartphone ou no leitor USB.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={cadastrarMutation.isPending}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={cadastrarMutation.isPending || !tagHex.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
              >
                {cadastrarMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Enviando para o Armário...</span>
                  </>
                ) : (
                  <span>Autorizar TAG</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* MODO 2: Leitura Remota pelo Leitor MFRC522 do Armário */}
        {tab === 'remoto' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-950/80 bg-indigo-50/50 dark:bg-indigo-950/20 text-xs text-slate-700 dark:text-slate-300 space-y-2">
              <p className="font-bold text-indigo-900 dark:text-indigo-300">
                Captura Automática via Hardware:
              </p>
              <p className="leading-relaxed">
                Ao clicar no botão abaixo, o comando <code>LER_NOVA_TAG</code> será enviado ao ESP32.
                O display OLED exibirá <strong>"Aprox. Nova TAG"</strong> e o sensor aguardará por até 30
                segundos. Ao encostar o cartão, a TAG será salva e sincronizada automaticamente!
              </p>
            </div>

            {leituraRemotaMutation.isPending && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-amber-600 mx-auto" />
                <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                  Aguardando aproximação do cartão no leitor do armário...
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  Tempo limite: 30 segundos (ou pressione o Botão Vermelho no ESP32 para cancelar)
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={leituraRemotaMutation.isPending}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleLeituraRemota}
                disabled={leituraRemotaMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
              >
                {leituraRemotaMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Lendo no Armário...</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-4 h-4" />
                    <span>Iniciar Escuta Remota</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
