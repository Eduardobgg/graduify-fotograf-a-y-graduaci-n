import { createFileRoute } from '@tanstack/react-router';
import { AuthForm } from '@/components/graduify/auth-form';
export const Route = createFileRoute('/registro')({
  head: () => ({ meta: [
    { title: 'Registro | Graduify' },
    { name: 'description', content: 'Registro en Graduify para negocios de fotografía y graduación.' },
    { property: 'og:title', content: 'Registro | Graduify' },
    { property: 'og:description', content: 'Registro en Graduify para negocios de fotografía y graduación.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: () => <AuthForm register />,
});
