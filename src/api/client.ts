import axios, { AxiosError } from 'axios';
import {
  AutenticarRequest,
  AutenticarResponse,
  LockerInfo,
  TagItem,
  TagCreateRequest,
  TagCreateResponse,
  TagDeleteResponse,
  AbrirResponse,
  AccessLogItem,
} from '../types';

export const TOKEN_STORAGE_KEY = 'smartlocker_token';
export const LOCKER_ID_STORAGE_KEY = 'smartlocker_locker_id';
export const MAC_STORAGE_KEY = 'smartlocker_mac';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Callback to invoke when 401 is received on protected routes
let onSessionExpiredCallback: (() => void) | null = null;
let onLockerInactiveCallback: ((message: string) => void) | null = null;

export const setSessionExpiredHandler = (callback: () => void) => {
  onSessionExpiredCallback = callback;
};

export const setLockerInactiveHandler = (callback: (message: string) => void) => {
  onLockerInactiveCallback = callback;
};

// Request interceptor to attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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

// Response interceptor to handle 401 and 409
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: unknown }>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // Ignore 401 on login route
    if (status === 401 && !url.includes('/dashboard/autenticar')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(LOCKER_ID_STORAGE_KEY);
      localStorage.removeItem(MAC_STORAGE_KEY);
      if (onSessionExpiredCallback) {
        if (!sessionExpiredTimeout) {
          sessionExpiredTimeout = setTimeout(() => {
            sessionExpiredTimeout = null;
          }, 2500);
          onSessionExpiredCallback();
        }
      }
    }

    // Detect locker inactive error (409 with specific message)
    if (status === 409) {
      const errorMsg = extractErrorMessage(error, '');
      const lower = errorMsg.toLowerCase();
      if (
        lower.includes('desativado') ||
        lower.includes('inativad') ||
        lower.includes('resetad')
      ) {
        if (onLockerInactiveCallback) {
          onLockerInactiveCallback(errorMsg);
        }
      }
    }

    return Promise.reject(error);
  }
);

// API Service functions
export const lockerApi = {
  autenticar: async (data: AutenticarRequest): Promise<AutenticarResponse> => {
    const res = await api.post<AutenticarResponse>('/dashboard/autenticar', data);
    return res.data;
  },

  getMeuArmario: async (): Promise<LockerInfo> => {
    const res = await api.get<LockerInfo>('/dashboard/meu-armario');
    return res.data;
  },

  getTags: async (): Promise<TagItem[]> => {
    const res = await api.get<TagItem[]>('/dashboard/tags');
    return res.data;
  },

  cadastrarTag: async (data: TagCreateRequest): Promise<TagCreateResponse> => {
    const res = await api.post<TagCreateResponse>('/dashboard/tags', data);
    return res.data;
  },

  removerTag: async (uid: string): Promise<TagDeleteResponse> => {
    const res = await api.delete<TagDeleteResponse>(`/dashboard/tags/${encodeURIComponent(uid)}`);
    return res.data;
  },

  solicitarAbertura: async (): Promise<AbrirResponse> => {
    const res = await api.post<AbrirResponse>('/dashboard/abrir');
    return res.data;
  },

  getHistorico: async (limite: number = 100): Promise<AccessLogItem[]> => {
    const res = await api.get<AccessLogItem[]>('/dashboard/historico', {
      params: { limite },
    });
    return res.data;
  },
};
