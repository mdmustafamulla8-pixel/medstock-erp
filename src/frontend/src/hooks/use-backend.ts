import { createActor } from "@/backend";
import type {
  DuplicateInfo,
  Medicine,
  MedicineId,
  MedicineWithHistory,
  PagedMedicines,
  UploadResult,
  UploadRow,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useListMedicines() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Medicine[]>({
    queryKey: ["medicines"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMedicines();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListMedicinesPaged(offset: bigint, limit: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PagedMedicines>({
    queryKey: ["medicines-paged", offset.toString(), limit.toString()],
    queryFn: async () => {
      if (!actor)
        return { total: 0n, offset: 0n, limit, items: [] } as PagedMedicines;
      return actor.listMedicinesPaged(offset, limit);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchMedicines(searchTerm: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Medicine[]>({
    queryKey: ["medicines-search", searchTerm],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchMedicines(searchTerm);
    },
    enabled: !!actor && !isFetching && searchTerm.trim().length > 0,
  });
}

export function useGetMedicine(id: MedicineId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<MedicineWithHistory | null>({
    queryKey: ["medicine", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getMedicine(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useDetectDuplicates() {
  const { actor } = useActor(createActor);
  return useMutation<[DuplicateInfo[], UploadRow[]], Error, UploadRow[]>({
    mutationFn: async (rows) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.detectDuplicates(rows);
    },
  });
}

export function useUploadBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<UploadResult, Error, UploadRow[]>({
    mutationFn: async (rows) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.uploadBatch(rows);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["medicines-paged"] });
    },
  });
}

export function useDeleteMedicine() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, MedicineId>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteMedicine(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["medicines-paged"] });
    },
  });
}

export function useDeleteMedicines() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<bigint, Error, MedicineId[]>({
    mutationFn: async (ids) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteMedicines(ids);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["medicines-paged"] });
    },
  });
}
