// src/pages/LoginPage.tsx
// Tela de login e conexão da Dashboard com o Armário Inteligente (API v3.0.0 / Manual V2)

import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Bluetooth,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { extractErrorMessage, lockerApi } from '../api/client';
import { BluetoothSetupModal } from '../components/BluetoothSetupModal';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [nomeArmario, setNomeArmario] = useState('');
  const [senhaMaquina, setSenhaMaquina] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isBtModalOpen, setIsBtModalOpen] = useState(false);

  const handleFillDemo = () => {
    setNomeArmario('Armario_01');
    setSenhaMaquina('senha-forte-123');
    setErrorMessage('');
  };

  const handleSetupSuccess = (novoNome: string, novaSenha: string) => {
    setNomeArmario(novoNome);
    setSenhaMaquina(novaSenha);
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNome = nomeArmario.trim();
    const cleanSenha = senhaMaquina.trim();

    if (!cleanNome) {
      setErrorMessage('Informe o nome cadastrado do armário.');
      return;
    }
    if (!cleanSenha) {
      setErrorMessage('Informe a senha da máquina.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await lockerApi.autenticar({
        nome: cleanNome,
        senha_maquina: cleanSenha,
      });

      login(res.token, res.maquina_id, res.nome);
      toast.success(`Conectado ao armário "${res.nome}" com sucesso!`);
    } catch (err: unknown) {
      const error = err as AxiosError<{ detail?: unknown }>;
      const status = error.response?.status;
      const detailMsg = extractErrorMessage(err, '');

      if (status === 401) {
        setErrorMessage('Senha da máquina incorreta. Verifique suas credenciais.');
      } else if (status === 404) {
        setErrorMessage(
          `Nenhum armário encontrado com o nome "${cleanNome}". Verifique a digitação ou realize a configuração presencial.`
        );
      } else if (status === 409) {
        setErrorMessage(
          'Este armário ainda não concluiu a configuração inicial no ESP32. Utilize o assistente Bluetooth/Serial para configurá-lo.'
        );
      } else {
        setErrorMessage(
          detailMsg || 'Não foi possível conectar ao armário. Verifique se a API está online.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20">
      <div className="w-full max-w-md">
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-xl shadow-indigo-500/25 mb-4">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Smart Locker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Painel de Gerenciamento do Armário Inteligente
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Conectar ao Armário
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Informe o nome e senha configurados na máquina (API v3.0.0).
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 flex items-start gap-3 text-rose-700 dark:text-rose-300 text-xs leading-relaxed animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Nome do Armário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={nomeArmario}
                  onChange={(e) => {
                    setNomeArmario(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Ex: Armario_01 ou Armario_Bloco_A"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm placeholder:text-slate-400 font-medium"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Senha da Máquina
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={senhaMaquina}
                  onChange={(e) => {
                    setSenhaMaquina(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Senha definida durante o setup"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm placeholder:text-slate-400 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !nomeArmario.trim() || !senhaMaquina.trim()}
              className="w-full mt-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Autenticando...</span>
                </>
              ) : (
                <span>Entrar no Painel</span>
              )}
            </button>
          </form>

          {/* Quick Setup Actions */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <button
              type="button"
              onClick={() => setIsBtModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors border border-dashed border-indigo-200 dark:border-indigo-800"
            >
              <Bluetooth className="w-4 h-4" />
              <span>Configurar Armário via Bluetooth / Serial</span>
            </button>

            <button
              type="button"
              onClick={handleFillDemo}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Preencher com credenciais de demonstração (Armario_01)</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-6">
          Smart Locker IoT System • API v3.0.0
        </p>
      </div>

      <BluetoothSetupModal
        isOpen={isBtModalOpen}
        onClose={() => setIsBtModalOpen(false)}
        onSuccessSetup={handleSetupSuccess}
      />
    </div>
  );
};
