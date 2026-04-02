import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Type, Type__2 } from "../backend";
import { useActor } from "./useActor";

export function useAllTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactionsSortedByTime();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useTodaysCount() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["todaysCount"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getTodaysTransactionCount();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useWeeklyAnalytics() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["weeklyAnalytics"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWeeklyAnalytics();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (transactionId: string) => {
      if (!actor) throw new Error("Actor not initialized");
      return actor.deleteTransaction(transactionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export { Type, Type__2 };
