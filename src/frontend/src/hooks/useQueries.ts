import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { LoveLetter, Memory, Reason } from '../backend';
import { ExternalBlob } from '../backend';

// Love Letter Queries
export function useGetLoveLetter() {
  const { actor, isFetching } = useActor();

  return useQuery<LoveLetter>({
    queryKey: ['loveLetter'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getLoveLetter();
    },
    enabled: !!actor && !isFetching,
    placeholderData: keepPreviousData,
    staleTime: 30000, // Consider data fresh for 30 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

export function useSetLoveLetter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, subtitle, message }: { title: string; subtitle: string; message: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.setLoveLetter(title, subtitle, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loveLetter'] });
    },
  });
}

// Memory Queries
export function useGetAllMemories() {
  const { actor, isFetching } = useActor();

  return useQuery<Memory[]>({
    queryKey: ['memories'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMemories();
    },
    enabled: !!actor && !isFetching,
    placeholderData: keepPreviousData,
    staleTime: 30000, // Consider data fresh for 30 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

export function useUploadMemory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, blob, caption }: { id: string; blob: ExternalBlob; caption: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.uploadMemory(id, blob, caption);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
    },
  });
}

export function useDeleteAllMemories() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteAllMemories();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
    },
  });
}

// Reason Queries
export function useGetAllReasons() {
  const { actor, isFetching } = useActor();

  return useQuery<Reason[]>({
    queryKey: ['reasons'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReasons();
    },
    enabled: !!actor && !isFetching,
    placeholderData: keepPreviousData,
    staleTime: 30000, // Consider data fresh for 30 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

export function useAddReason() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, text, icon }: { id: string; text: string; icon: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addReason(id, text, icon);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reasons'] });
    },
  });
}

export function useUpdateReason() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, text, icon }: { id: string; text: string; icon: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateReason(id, text, icon);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reasons'] });
    },
  });
}
