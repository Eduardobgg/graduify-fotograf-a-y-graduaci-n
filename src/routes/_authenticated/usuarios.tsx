import { createFileRoute, redirect, useRouter, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Users, Save, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isAdministrator, type Profile } from '@/lib/auth';
import { listProfiles, updateProfileRole, verifyAdministrator } from '@/lib/profiles';

export const Route = createFileRoute('/_authenticated/usuarios')({
  beforeLoad: async ({ context }) => {
    if (!isAdministrator(context.profile.rol)) throw redirect({ to: '/', replace: true });
    try { await verifyAdministrator(); }
    catch { throw redirect({ to: '/', replace: true }); }
  },
  head: () => ({ meta: [
    { title: 'Usuarios | Graduify' },
    { name: 'description', content: 'Administración de usuarios y roles en Graduify.' },
    { property: 'og:title', content: 'Usuarios | Graduify' },
    { property: 'og:description', content: 'Administración de usuarios y roles en Graduify.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Page,
});
function RoleRow({ profile, onSaved }: { profile: Profile; onSaved: (profile: Profile) => Promise<void> }) {
  const [role, setRole] = useState(profile.rol);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      const saved = await updateProfileRole(profile.id, role);
      toast.success('Rol actualizado.');
      await onSaved(saved);
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo cambiar el rol.'); }
    finally { setBusy(false); }
  }
  return <li className="flex flex-wrap items-center justify-between gap-4 border-b py-5">
    <p className="min-w-0 flex-1 basis-40 break-words font-medium">{profile.nombre}</p>
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Select value={role} disabled={busy} onValueChange={(value) => { if (value === 'administrador' || value === 'vendedor') setRole(value); }}>
        <SelectTrigger aria-label={`Rol de ${profile.nombre}`} className="h-11 min-w-0 flex-1 sm:w-44"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="administrador">Administrador</SelectItem><SelectItem value="vendedor">Vendedor</SelectItem></SelectContent>
      </Select>
      <Button variant="outline" className="size-11 shrink-0" onClick={save} disabled={busy || role === profile.rol} aria-label={`Guardar rol de ${profile.nombre}`} title="Guardar rol"><Save aria-hidden="true" /></Button>
    </div>
  </li>;
}
function Page() {
  const [page, setPage] = useState(0);
  const { profile: currentProfile } = Route.useRouteContext();
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['profiles', page], queryFn: () => listProfiles(page), retry: false });
  async function onSaved(saved: Profile) {
    await queryClient.invalidateQueries({ queryKey: ['profiles'] });
    if (saved.id === currentProfile.id && !isAdministrator(saved.rol)) {
      queryClient.removeQueries({ queryKey: ['profiles'] });
      await navigate({ to: '/', replace: true });
    }
    await router.invalidate();
  }
  return <section className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-10">
    <div className="mb-8 flex items-center gap-3"><Users className="size-7 text-primary" aria-hidden="true" /><h1 className="text-3xl font-semibold">Usuarios</h1></div>
    {query.isPending ? <p role="status" className="text-muted-foreground">Cargando usuarios…</p> : query.isError ? <div><p role="alert" className="text-destructive">{query.error.message}</p><Button variant="outline" className="mt-4 min-h-11" onClick={() => query.refetch()}>Intentar de nuevo</Button></div> : <>
      <p className="text-sm text-muted-foreground">{query.data.count} usuarios</p>
      {query.data.profiles.length === 0 ? <p className="py-8 text-muted-foreground">No hay usuarios registrados.</p> : <ul>{query.data.profiles.map((profile) => <RoleRow key={`${profile.id}-${profile.rol}`} profile={profile} onSaved={onSaved} />)}</ul>}
      <div className="mt-6 flex items-center justify-end gap-3"><Button variant="outline" size="icon" className="size-11" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Página anterior"><ChevronLeft /></Button><span className="text-sm">Página {page + 1}</span><Button variant="outline" size="icon" className="size-11" disabled={(page + 1) * 25 >= query.data.count} onClick={() => setPage(page + 1)} aria-label="Página siguiente"><ChevronRight /></Button></div>
    </>}
  </section>;
}
