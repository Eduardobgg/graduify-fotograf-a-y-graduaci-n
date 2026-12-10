import { createFileRoute } from '@tanstack/react-router';
import { AuthForm } from '@/components/graduify/auth-form';
export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Iniciar sesión | Graduify' },
    { name: 'description', content: 'Iniciar sesión en Graduify para negocios de fotografía y graduación.' },
    { property: 'og:title', content: 'Iniciar sesión | Graduify' },
    { property: 'og:description', content: 'Iniciar sesión en Graduify para negocios de fotografía y graduación.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: () => <AuthForm />,
});
