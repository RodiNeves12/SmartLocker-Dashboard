// src/api/client.ts
// Instância do Axios, interceptors de autenticação e serviços de comunicação com a SmartLocker API v3.0.0

import axios, { AxiosError } from 'axios';
import {
  DashboardAuthRequest,
  DashboardAuthResponse,
  DashboardLockerEstadoResponse,
  DashboardTagItemResponse,
  DashboardComandoEnfileiradoResponse,
  DashboardComandoStatusResponse,
  DashboardLogsListResponse,
} from '../types';

export const TOKEN_STORAGE_KEY = 'smartlocker_token';
export const LOCKER_ID_STORAGE_KEY = 'smartlocker_maquina_id';
export const LOCKER_NAME_STORAGE_KEY = 'smartlocker_nome';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Callbacks para eventos globais de sessão
let onSessionExpiredCallback: (() => void) | null = null;
let onLockerInactiveCallback: ((message: string) => void) | null = null;

export const setSessionExpiredHandler = (callback: () => void) => {
  onSessionExpiredCallback = callback;
};

export const setLockerInactiveHandler = (callback: (message: string) => void) => {
  onLockerInactiveCallback = callback;
};

// Interceptor de requisições: anexa o token Bearer salvo
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Utilitário universal para extrair mensagens de erro amigáveis de respostas da API
 */
export function extractErrorMessage(
  error: unknown,
  fallback = 'Ocorreu um erro inesperado'
): string {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data) {
      if (typeof data === 'string') return data;
      if (typeof data.detail === 'string') return data.detail;
      if (Array.isArray(data.detail)) {
        return data.detail
          .map((item: { msg?: string; message?: string } | unknown) =>
            typeof item === 'object' && item !== null && 'msg' in item
              ? String((item as { msg: string }).msg)
              : typeof item === 'object' && item !== null && 'message' in item
                ? String((item as { message: string }).message)
                : JSON.stringify(item)
          )
          .join('; ');
      }
      if (typeof (data as { message?: string }).message === 'string') {
        return (data as { message: string }).message;
      }
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

let sessionExpiredTimeout: ReturnType<typeof setTimeout> | null = null;

// Interceptor de resposta: gerencia 401 e 409
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: unknown }>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // Se receber 401 em rotas autenticadas (ignora a rota de login POST /dashboard/lockers)
    if (status === 401 && !url.includes('/dashboard/lockers')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(LOCKER_ID_STORAGE_KEY);
      localStorage.removeItem(LOCKER_NAME_STORAGE_KEY);
      if (onSessionExpiredCallback) {
        if (!sessionExpiredTimeout) {
          sessionExpiredTimeout = setTimeout(() => {
            sessionExpiredTimeout = null;
          }, 2500);
          onSessionExpiredCallback();
        }
      }
    }

    // Detecta armário desativado ou resetado (409)
    if (status === 409) {
      const errorMsg = extractErrorMessage(error, '');
      const lower = errorMsg.toLowerCase();
      if (
        lower.includes('desativado') ||
        lower.includes('inativad') ||
        lower.includes('resetad') ||
        lower.includes('não concluiu a configuração')
      ) {
        if (onLockerInactiveCallback) {
          onLockerInactiveCallback(errorMsg);
        }
      }
    }

    return Promise.reject(error);
  }
);

// ============================================================================
// SERVIÇOS DA API DO SMART LOCKER (CONTRATOS DO MANUAL V2)
// ============================================================================

export const lockerApi = {
  /**
   * Realiza login/vínculo da Dashboard ao armário (POST /dashboard/lockers)
   */
  autenticar: async (dados: DashboardAuthRequest): Promise<DashboardAuthResponse> => {
    const res = await api.post<DashboardAuthResponse>('/dashboard/lockers', dados);
    return res.data;
  },

  /**
   * Consulta o diagnóstico e telemetria em tempo real (GET /dashboard/lockers/{id}/estado)
   */
  getEstado: async (maquinaId: number): Promise<DashboardLockerEstadoResponse> => {
    const res = await api.get<DashboardLockerEstadoResponse>(`/dashboard/lockers/${maquinaId}/estado`);
    return res.data;
  },

  /**
   * Lista todas as TAGs autorizadas para o armário (GET /dashboard/lockers/{id}/tags)
   */
  getTags: async (maquinaId: number): Promise<DashboardTagItemResponse[]> => {
    const res = await api.get<DashboardTagItemResponse[]>(`/dashboard/lockers/${maquinaId}/tags`);
    return res.data;
  },

  /**
   * Enfileira adição de uma TAG no armário (POST /dashboard/lockers/{id}/tags)
   */
  adicionarTag: async (
    maquinaId: number,
    tagHex: string
  ): Promise<DashboardComandoEnfileiradoResponse> => {
    const res = await api.post<DashboardComandoEnfileiradoResponse>(
      `/dashboard/lockers/${maquinaId}/tags`,
      {
        comando: 'ADICIONAR_TAG',
        tag_hex: tagHex,
      }
    );
    return res.data;
  },

  /**
   * Enfileira remoção de uma TAG do armário (DELETE /dashboard/lockers/{id}/tags/{uid})
   */
  removerTag: async (
    maquinaId: number,
    tagHex: string
  ): Promise<DashboardComandoEnfileiradoResponse> => {
    const res = await api.delete<DashboardComandoEnfileiradoResponse>(
      `/dashboard/lockers/${maquinaId}/tags/${encodeURIComponent(tagHex)}`
    );
    return res.data;
  },

  /**
   * Enfileira comando de abertura remota da trava (POST /dashboard/lockers/{id}/comandos/abrir)
   */
  solicitarAbertura: async (maquinaId: number): Promise<DashboardComandoEnfileiradoResponse> => {
    const res = await api.post<DashboardComandoEnfileiradoResponse>(
      `/dashboard/lockers/${maquinaId}/comandos/abrir`
    );
    return res.data;
  },

  /**
   * Coloca o leitor físico MFRC522 do armário em escuta remota por 30s (POST /dashboard/lockers/{id}/comandos/ler-tag)
   */
  solicitarLeituraRemota: async (maquinaId: number): Promise<DashboardComandoEnfileiradoResponse> => {
    const res = await api.post<DashboardComandoEnfileiradoResponse>(
      `/dashboard/lockers/${maquinaId}/comandos/ler-tag`
    );
    return res.data;
  },

  /**
   * Consulta o estado de execução de um comando enfileirado (GET /dashboard/comandos/{comando_id})
   */
  consultarComando: async (comandoId: number): Promise<DashboardComandoStatusResponse> => {
    const res = await api.get<DashboardComandoStatusResponse>(`/dashboard/comandos/${comandoId}`);
    return res.data;
  },

  /**
   * Consulta o histórico de auditoria com suporte a polling delta (GET /dashboard/lockers/{id}/logs)
   */
  getLogs: async (
    maquinaId: number,
    limite = 100,
    ultimoLogId?: number | null
  ): Promise<DashboardLogsListResponse> => {
    const params: Record<string, any> = { limite };
    if (ultimoLogId !== undefined && ultimoLogId !== null) {
      params.ultimo_log_id = ultimoLogId;
    }
    const res = await api.get<DashboardLogsListResponse>(`/dashboard/lockers/${maquinaId}/logs`, {
      params,
    });
    return res.data;
  },

  /**
   * Utilitário assíncrono para acompanhar a conclusão de um comando no hardware
   */
  aguardarResolucaoComando: async (
    comandoId: number,
    timeoutMs = 15000,
    intervaloMs = 1000
  ): Promise<DashboardComandoStatusResponse> => {
    const inicio = Date.now();

    while (Date.now() - inicio < timeoutMs) {
      const status = await lockerApi.consultarComando(comandoId);

      if (status.estado === 'Executado') {
        if (status.status_execucao === 'sucesso') {
          return status;
        } else {
          throw new Error(status.mensagem || 'Falha na execução do comando no hardware.');
        }
      }

      await new Promise((resolve) => setTimeout(resolve, intervaloMs));
    }

    throw new Error('Tempo limite esgotado aguardando execução do comando pelo armário.');
  },
};
