import { createFileRoute, redirect } from '@tanstack/react-router';
import { readIdentity } from '@/lib/auth';
import { AppShell } from '@/components/graduify/app-shell';

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => {
    const identity = await readIdentity();
    if (!identity) throw redirect({ to: '/auth', replace: true });
    return identity;
  },
  component: AppShell,
});
