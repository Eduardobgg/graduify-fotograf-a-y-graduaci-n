import { queryOptions } from '@tanstack/react-query';
import { loadGroups } from './groups.functions';
export function unwrap<T>(result: { data: T | null; error: string | null }): T {
  if (result.error !== null) throw new Error(result.error);
  if (result.data === null) throw new Error('No se encontraron datos.');
  return result.data;
}
export const groupsQuery = () => queryOptions({ queryKey: ['graduify-groups'], queryFn: async () => unwrap(await loadGroups()), staleTime: 30_000, retry: false });
