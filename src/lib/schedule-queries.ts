import { queryOptions } from "@tanstack/react-query";
import { unwrap } from "./group-queries";
import { loadOperations } from "./schedule.functions";

export const operationsKey = ["graduify-operations"] as const;

export const operationsQuery = () =>
  queryOptions({
    queryKey: operationsKey,
    queryFn: async () => unwrap(await loadOperations()),
    staleTime: 30_000,
    retry: false,
  });
