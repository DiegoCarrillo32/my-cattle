"use client";

// React Query hooks over the feature query modules (§6.4-14: reads always go
// through these hooks, never a loose fetch from a component).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listFarms, createFarm } from "@/features/farms/queries";
import { listMovements, transferAnimal } from "@/features/farms/movements";
import { listAnimals, createAnimal, type NewAnimalInput } from "@/features/animals/queries";
import { listTransactions, createTransaction } from "@/features/transactions/queries";
import { listHealthEvents, createHealthEvent } from "@/features/health/queries";
import { listMatings, createMating, listBirths, createBirth } from "@/features/breeding/queries";
import { listExpenses, createExpense } from "@/features/expenses/queries";
import { buildTimeline } from "@/features/records/queries";
import type { RecordEvent } from "@/lib/types";

export const useFarms = () => useQuery({ queryKey: ["farms"], queryFn: listFarms });
export const useAnimals = () => useQuery({ queryKey: ["animals"], queryFn: listAnimals });
export const useTransactions = () => useQuery({ queryKey: ["transactions"], queryFn: listTransactions });
export const useHealthEvents = () => useQuery({ queryKey: ["healthEvents"], queryFn: listHealthEvents });
export const useMovements = () => useQuery({ queryKey: ["movements"], queryFn: listMovements });
export const useMatings = () => useQuery({ queryKey: ["matings"], queryFn: listMatings });
export const useBirths = () => useQuery({ queryKey: ["births"], queryFn: listBirths });
export const useExpenses = () => useQuery({ queryKey: ["expenses"], queryFn: listExpenses });

function useInvalidatingMutation<TInput, TOutput = unknown>(fn: (input: TInput) => Promise<TOutput>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries(),
  });
}

export const useCreateFarm = () => useInvalidatingMutation(createFarm);
export const useCreateAnimal = () => useInvalidatingMutation<NewAnimalInput, string>((i) => createAnimal(i));
export const useCreateTransaction = () => useInvalidatingMutation(createTransaction);
export const useCreateHealthEvent = () => useInvalidatingMutation(createHealthEvent);
export const useTransferAnimal = () => useInvalidatingMutation(transferAnimal);
export const useCreateMating = () => useInvalidatingMutation(createMating);
export const useCreateBirth = () => useInvalidatingMutation(createBirth);
export const useCreateExpense = () => useInvalidatingMutation(createExpense);

export function useTimeline(): { data: RecordEvent[] | undefined; isLoading: boolean; isError: boolean } {
  const farms = useFarms();
  const animals = useAnimals();
  const transactions = useTransactions();
  const healthEvents = useHealthEvents();
  const movements = useMovements();
  const matings = useMatings();
  const births = useBirths();
  const expenses = useExpenses();
  const all = [farms, animals, transactions, healthEvents, movements, matings, births, expenses];
  const isLoading = all.some((q) => q.isLoading);
  const ready = all.every((q) => q.data !== undefined);
  return {
    isLoading,
    isError: all.some((q) => q.isError),
    data: ready
      ? buildTimeline({
          farms: farms.data!,
          animals: animals.data!,
          transactions: transactions.data!,
          healthEvents: healthEvents.data!,
          movements: movements.data!,
          matings: matings.data!,
          births: births.data!,
          expenses: expenses.data!,
        })
      : undefined,
  };
}
