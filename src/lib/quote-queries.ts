import { queryOptions } from "@tanstack/react-query";
import { unwrap } from "./group-queries";
import { loadCatalog } from "./quote.functions";

export const catalogKey = ["graduify-catalog"] as const;

export const catalogQuery = () =>
  queryOptions({
    queryKey: catalogKey,
    queryFn: async () => unwrap(await loadCatalog()),
    staleTime: 30_000,
    retry: false,
  });
