// src/api/queries.ts
// Hooks do TanStack Query integrados aos novos contratos da API v3.0.0

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lockerApi } from './client';

export const useMeuArmario = (maquinaId: number | null, enabled = true) => {
  return useQuery({
    queryKey: ['meu-armario', maquinaId],
    queryFn: () => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      return lockerApi.getEstado(maquinaId);
    },
    enabled: enabled && !!maquinaId,
    refetchInterval: (query) => (query.state.error ? false : 3000), // Polling a cada 3s para telemetria em tempo real
    refetchOnWindowFocus: true,
  });
};

export const useTags = (maquinaId: number | null, enabled = true) => {
  return useQuery({
    queryKey: ['tags', maquinaId],
    queryFn: () => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      return lockerApi.getTags(maquinaId);
    },
    enabled: enabled && !!maquinaId,
    refetchOnWindowFocus: true,
  });
};

export const useCadastrarTag = (maquinaId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tagHex, aguardar = true }: { tagHex: string; aguardar?: boolean }) => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      const enfileirado = await lockerApi.adicionarTag(maquinaId, tagHex);
      if (aguardar && enfileirado.comando_id) {
        // Aguarda o ESP32 salvar na memória e confirmar
        return await lockerApi.aguardarResolucaoComando(enfileirado.comando_id, 10000);
      }
      return enfileirado;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags', maquinaId] });
      queryClient.invalidateQueries({ queryKey: ['historico', maquinaId] });
    },
  });
};

export const useRemoverTag = (maquinaId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tagHex, aguardar = true }: { tagHex: string; aguardar?: boolean }) => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      const enfileirado = await lockerApi.removerTag(maquinaId, tagHex);
      if (aguardar && enfileirado.comando_id) {
        // Aguarda o ESP32 remover da RAM e confirmar
        return await lockerApi.aguardarResolucaoComando(enfileirado.comando_id, 10000);
      }
      return enfileirado;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags', maquinaId] });
      queryClient.invalidateQueries({ queryKey: ['historico', maquinaId] });
    },
  });
};

export const useSolicitarAbertura = (maquinaId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ aguardar = true }: { aguardar?: boolean } = {}) => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      const enfileirado = await lockerApi.solicitarAbertura(maquinaId);
      if (aguardar && enfileirado.comando_id) {
        // Aguarda o ESP32 acionar o relé e recolher a trava
        return await lockerApi.aguardarResolucaoComando(enfileirado.comando_id, 10000);
      }
      return enfileirado;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meu-armario', maquinaId] });
      queryClient.invalidateQueries({ queryKey: ['historico', maquinaId] });
    },
  });
};

export const useSolicitarLeituraRemota = (maquinaId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      const enfileirado = await lockerApi.solicitarLeituraRemota(maquinaId);
      // Aguarda até 32 segundos pela leitura física no leitor MFRC522 do armário
      return await lockerApi.aguardarResolucaoComando(enfileirado.comando_id, 35000);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags', maquinaId] });
      queryClient.invalidateQueries({ queryKey: ['historico', maquinaId] });
    },
  });
};

export const useHistorico = (
  maquinaId: number | null,
  limite = 100,
  ultimoLogId?: number | null,
  enabled = true
) => {
  return useQuery({
    queryKey: ['historico', maquinaId, limite, ultimoLogId],
    queryFn: () => {
      if (!maquinaId) throw new Error('ID do armário não definido');
      return lockerApi.getLogs(maquinaId, limite, ultimoLogId);
    },
    enabled: enabled && !!maquinaId,
    refetchInterval: (query) => (query.state.error ? false : 5000), // Atualiza histórico a cada 5s
    refetchOnWindowFocus: true,
  });
};
