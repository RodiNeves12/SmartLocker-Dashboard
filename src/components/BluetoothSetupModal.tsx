// src/components/BluetoothSetupModal.tsx
// Modal de Assistente para Provisionamento e Configuração do ESP32 via Bluetooth Serial / Web Serial

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Bluetooth,
  Wifi,
  Globe,
  Lock,
  Cpu,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowRight,
  Radio,
  ChevronRight,
} from 'lucide-react';
import {
  esp32BluetoothService,
  Esp32SerialBluetoothService,
  SetupLogEntry,
} from '../services/esp32Bluetooth';
import { Esp32SetupConfig } from '../types';
import { toast } from 'sonner';

interface BluetoothSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessSetup?: (nomeArmario: string, senhaMaquina: string) => void;
}

export const BluetoothSetupModal: React.FC<BluetoothSetupModalProps> = ({
  isOpen,
  onClose,
  onSuccessSetup,
}) => {
  const isSupported = Esp32SerialBluetoothService.isWebSerialSupported();

  // Estados do formulário de setup
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiHostname, setWifiHostname] = useState('armario-esp32');
  const [apiLink, setApiLink] = useState(() => import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000');
  const [nomeArmario, setNomeArmario] = useState('Armario_01');
  const [senhaMaquina, setSenhaMaquina] = useState('senha-forte-123');

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isConnecting, setIsConnecting] = useState(false);
  const [logs, setLogs] = useState<SetupLogEntry[]>([]);
  const [progressMsg, setProgressMsg] = useState('');
  const [progressStep, setProgressStep] = useState({ current: 0, total: 4 });
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAddLog = (entry: SetupLogEntry) => {
    setLogs((prev) => [...prev, entry]);
  };

  const handleConnect = async () => {
    setErrorMsg('');
    setIsConnecting(true);
    try {
      await esp32BluetoothService.conectar(handleAddLog);
      toast.success('Porta Serial/Bluetooth conectada com sucesso!');
      setStep(2);
    } catch (err: any) {
      setErrorMsg(err.message || 'Falha ao conectar.');
      toast.error(err.message || 'Erro ao conectar à porta.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleStartSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wifiSsid.trim()) {
      setErrorMsg('Informe o nome da rede Wi-Fi (SSID).');
      return;
    }
    if (!apiLink.trim()) {
      setErrorMsg('Informe a URL da API.');
      return;
    }
    if (!nomeArmario.trim() || !senhaMaquina.trim()) {
      setErrorMsg('Informe o nome e a senha da máquina para o armário.');
      return;
    }

    setErrorMsg('');
    setStep(3);

    const config: Esp32SetupConfig = {
      wifiSsid,
      wifiPassword,
      wifiHostname,
      apiLink,
      usuario: nomeArmario,
      senha: senhaMaquina,
    };

    try {
      await esp32BluetoothService.executarSetup(
        config,
        (current, total, msg) => {
          setProgressStep({ current, total });
          setProgressMsg(msg);
        },
        handleAddLog
      );

      toast.success('Configuração gravada no ESP32!');
      setStep(4);
      onSuccessSetup?.(nomeArmario, senhaMaquina);
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro durante a transmissão dos comandos.');
      toast.error(err.message || 'Erro no envio da configuração.');
    }
  };

  const handleClose = async () => {
    if (esp32BluetoothService.getConnected()) {
      await esp32BluetoothService.desconectar(handleAddLog);
    }
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Bluetooth className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Assistente de Setup ESP32 (Bluetooth / Serial)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure Wi-Fi, URL da API e credenciais do armário
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser compatibility check */}
        {!isSupported && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-950/40 dark:border-amber-900/60 flex items-start gap-3 text-amber-800 dark:text-amber-300 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-semibold">Navegador não compatível com Web Serial / Bluetooth</p>
              <p className="mt-0.5">
                Para conectar ao ESP32 diretamente pelo navegador, utilize o{' '}
                <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong> no computador.
              </p>
            </div>
          </div>
        )}

        {/* Steps Breadcrumb */}
        <div className="flex items-center justify-between mt-4 px-2 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs font-semibold text-slate-500">
          <span className={step === 1 ? 'text-indigo-600 dark:text-indigo-400' : ''}>
            1. Conectar
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className={step === 2 ? 'text-indigo-600 dark:text-indigo-400' : ''}>
            2. Parâmetros
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className={step === 3 ? 'text-indigo-600 dark:text-indigo-400' : ''}>
            3. Transmissão
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className={step === 4 ? 'text-emerald-600 dark:text-emerald-400' : ''}>
            4. Conclusão
          </span>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* PASSO 1: Preparação e Conexão */}
        {step === 1 && (
          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-950/80 bg-indigo-50/50 dark:bg-indigo-950/20 text-xs text-slate-700 dark:text-slate-300 space-y-2">
              <p className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                <Radio className="w-4 h-4 animate-pulse text-indigo-600" />
                Instruções de Inicialização Presencial:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  No hardware do ESP32, pressione o <strong>Botão Azul (GPIO 18)</strong>. O display
                  OLED exibirá <code>"Modo BT Aguardando"</code>.
                </li>
                <li>
                  No Windows, pareie o dispositivo Bluetooth <strong>"SmartLock_Setup"</strong> (caso utilize conexão sem fio) ou conecte o cabo USB Serial.
                </li>
                <li>Clique no botão abaixo para selecionar a porta COM correspondente.</li>
              </ol>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConnect}
                disabled={!isSupported || isConnecting}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-lg shadow-sm transition-all"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Conectando...</span>
                  </>
                ) : (
                  <>
                    <Bluetooth className="w-4 h-4" />
                    <span>Conectar ao ESP32</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* PASSO 2: Formulário de Parâmetros */}
        {step === 2 && (
          <form onSubmit={handleStartSetup} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Rede Wi-Fi (SSID) *
                </label>
                <div className="relative">
                  <Wifi className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="Ex: MinhaRedeWiFi"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Senha do Wi-Fi
                </label>
                <input
                  type="password"
                  value={wifiPassword}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="Senha da rede sem fio"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Hostname na Rede
                </label>
                <input
                  type="text"
                  value={wifiHostname}
                  onChange={(e) => setWifiHostname(e.target.value)}
                  placeholder="armario-esp32"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  URL da API Central *
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={apiLink}
                    onChange={(e) => setApiLink(e.target.value)}
                    placeholder="http://192.168.1.100:8000"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Nome do Armário *
                </label>
                <div className="relative">
                  <Cpu className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={nomeArmario}
                    onChange={(e) => setNomeArmario(e.target.value)}
                    placeholder="Ex: Armario_01"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Senha da Máquina *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={senhaMaquina}
                    onChange={(e) => setSenhaMaquina(e.target.value)}
                    placeholder="Ex: senha-forte-123"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 rounded-lg transition-colors"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-sm transition-all"
              >
                <span>Gravar no ESP32</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* PASSO 3: Transmissão e Terminal */}
        {step === 3 && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                {progressMsg || 'Transmitindo comandos...'}
              </span>
              <span>
                Passo {progressStep.current} de {progressStep.total}
              </span>
            </div>

            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{
                  width: `${(progressStep.current / progressStep.total) * 100}%`,
                }}
              ></div>
            </div>

            {/* Terminal Log Box */}
            <div className="bg-slate-950 rounded-xl p-3 text-emerald-400 font-mono text-[11px] h-48 overflow-y-auto space-y-1 border border-slate-800 shadow-inner">
              <div className="text-slate-500 flex items-center gap-1.5 pb-1 border-b border-slate-800 mb-2">
                <Terminal className="w-3.5 h-3.5" />
                <span>Console de Comunicação Serial / Bluetooth</span>
              </div>
              {logs.map((log, index) => (
                <div key={index} className="flex items-start gap-1.5">
                  <span className="text-slate-600 select-none">[{log.timestamp}]</span>
                  <span
                    className={
                      log.tipo === 'enviado'
                        ? 'text-cyan-400'
                        : log.tipo === 'recebido'
                        ? 'text-emerald-300 font-bold'
                        : log.tipo === 'erro'
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }
                  >
                    {log.tipo === 'enviado' && '>>> '}
                    {log.tipo === 'recebido' && '<<< '}
                    {log.texto}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PASSO 4: Conclusão */}
        {step === 4 && (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Comandos de Setup Enviados com Sucesso!
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                O ESP32 entrou em modo <code>ESTADO_SOLICITAR_TAG_ADMIN_BT</code>.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 text-left">
              <p className="font-bold mb-1">Última etapa necessária no hardware:</p>
              <p>
                Aproxime o cartão que será definido como <strong>TAG Administrador (Master)</strong> no
                leitor físico MFRC522 do armário. O ESP32 conectará ao Wi-Fi e fará o registro
                automático na API!
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all"
              >
                Concluir & Conectar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
