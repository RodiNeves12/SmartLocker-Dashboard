import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lockerApi } from './client';
import { TagCreateRequest } from '../types';

export const useMeuArmario = (enabled = true) => {
  return useQuery({
    queryKey: ['meu-armario'],
    queryFn: lockerApi.getMeuArmario,
    enabled,
    refetchInterval: (query) => (query.state.error ? false : 5000), // Poll every 5s unless in error state
    refetchOnWindowFocus: true,
  });
};

export const useTags = (enabled = true) => {
  return useQuery({
    queryKey: ['tags'],
    queryFn: lockerApi.getTags,
    enabled,
  });
};

export const useCadastrarTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: TagCreateRequest) => lockerApi.cadastrarTag(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['historico'] });
    },
  });
};

export const useRemoverTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (uid: string) => lockerApi.removerTag(uid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['historico'] });
    },
  });
};

export const useSolicitarAbertura = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: lockerApi.solicitarAbertura,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meu-armario'] });
      queryClient.invalidateQueries({ queryKey: ['historico'] });
    },
  });
};

export const useHistorico = (limite: number = 100, enabled = true) => {
  return useQuery({
    queryKey: ['historico', limite],
    queryFn: () => lockerApi.getHistorico(limite),
    enabled,
  });
};
