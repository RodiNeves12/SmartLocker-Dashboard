import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { extractErrorMessage, lockerApi } from '../api/client';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [macAddress, setMacAddress] = useState('');
  const [useMask, setUseMask] = useState(true);
  const [senhaMaquina, setSenhaMaquina] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Format MAC address as XX:XX:XX:XX:XX:XX if mask is active
  const handleMacChange = (value: string) => {
    if (!useMask) {
      setMacAddress(value.toUpperCase().slice(0, 17));
      if (errorMessage) setErrorMessage('');
      return;
    }

    let clean = value.replace(/[^a-fA-F0-9]/g, '').toUpperCase();
    if (clean.length > 12) clean = clean.slice(0, 12);
    const parts = [];
    for (let i = 0; i < clean.length; i += 2) {
      parts.push(clean.slice(i, i + 2));
    }
    setMacAddress(parts.join(':'));
    if (errorMessage) setErrorMessage('');
  };

  const handleFillDemo = () => {
    setMacAddress('AA:BB:CC:DD:EE:01');
    setSenhaMaquina('senha-forte-123');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMac = macAddress.trim().toUpperCase();
    const cleanSenha = senhaMaquina.trim();

    if (!cleanMac) {
      setErrorMessage('Informe o MAC Address do armário.');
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
        mac_address: cleanMac,
        senha_maquina: cleanSenha,
      });

      login(res.access_token, res.locker_id, cleanMac);
      toast.success('Conectado ao armário com sucesso!');
    } catch (err: unknown) {
      const error = err as AxiosError<{ detail?: unknown }>;
      if (error.response?.status === 401) {
        setErrorMessage(
          'Credenciais inválidas: MAC não localizado, senha incorreta ou armário desativado.'
        );
      } else {
        const detailStr = extractErrorMessage(
          err,
          'Não foi possível conectar ao armário. Verifique sua conexão com o servidor.'
        );
        setErrorMessage(detailStr);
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
              Informe as credenciais configuradas no firmware do ESP32.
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  MAC Address do Armário
                </label>
                <button
                  type="button"
                  onClick={() => setUseMask(!useMask)}
                  className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {useMask ? 'Desativar máscara' : 'Ativar máscara'}
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={macAddress}
                  onChange={(e) => handleMacChange(e.target.value)}
                  placeholder={useMask ? 'AA:BB:CC:DD:EE:01' : 'AABBCCDDEE01 ou AA:BB:CC:DD:EE:01'}
                  maxLength={17}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-sm uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  required
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {useMask
                  ? 'Máscara ativa: Formato XX:XX:XX:XX:XX:XX'
                  : 'Digitação livre: Com ou sem dois pontos (máx 17 caracteres)'}
              </p>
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
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Autenticando...</span>
                </>
              ) : (
                <span>Acessar Armário</span>
              )}
            </button>
          </form>

          {/* Quick Fill / Help */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Ambiente de Testes?
            </span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              Preencher dados de exemplo
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Smart Locker &copy; 2026 &bull; Comunicação criptografada com a API
        </p>
      </div>
    </div>
  );
};
