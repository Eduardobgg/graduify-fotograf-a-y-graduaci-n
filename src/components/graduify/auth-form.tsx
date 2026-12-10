import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { GraduationCap, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getSupabase } from '@/lib/supabase';
import { signupMetadata } from '@/lib/auth';

export function AuthForm({ register = false }: { register?: boolean }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    try {
      const supabase = getSupabase();
      if (register) {
        const { data, error: failure } = await supabase.auth.signUp({ email, password,
          options: { data: signupMetadata(String(form.get('nombre') ?? '')), emailRedirectTo: window.location.origin } });
        if (failure) throw failure;
        if (!data.session) { setConfirmed(true); return; }
      } else {
        const { error: failure } = await supabase.auth.signInWithPassword({ email, password });
        if (failure) throw failure;
      }
      await navigate({ to: '/', replace: true });
    } catch (failure) {
      const code = failure && typeof failure === 'object' && 'code' in failure ? failure.code : '';
      setError(code === 'invalid_credentials' ? 'El correo o la contraseña no son correctos.'
        : code === 'email_not_confirmed' ? 'Confirma tu correo antes de iniciar sesión.'
        : code === 'user_already_exists' ? 'Este correo ya está registrado.'
        : code === 'weak_password' ? 'La contraseña no cumple los requisitos de seguridad.'
        : code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' ? 'Espera un momento antes de volver a intentarlo.'
        : register ? 'No se pudo crear tu cuenta. Revisa tus datos e intenta de nuevo.' : 'No se pudo iniciar sesión. Intenta de nuevo.');
    } finally { setBusy(false); }
  }
  return <main className="flex min-h-svh items-center justify-center px-6 py-12">
    <div className="w-full max-w-sm">
      <div className="mb-10 flex items-center justify-center gap-3"><span className="brand-mark"><GraduationCap aria-hidden="true" /></span><h1 className="font-display text-4xl font-semibold">Graduify<span className="text-primary">.</span></h1></div>
      <h2 className="text-2xl font-semibold">{confirmed ? 'Confirma tu correo' : register ? 'Crea tu cuenta' : 'Iniciar sesión'}</h2>
      {confirmed ? <><p className="mt-4 text-sm leading-6 text-muted-foreground" role="status">Te enviamos un enlace para confirmar tu cuenta. Revisa tu correo antes de iniciar sesión.</p><Button asChild className="mt-6 min-h-11 w-full"><Link to="/auth">Ir al inicio de sesión</Link></Button></> : <>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {register && <div className="space-y-2"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" name="nombre" autoComplete="name" required maxLength={100} className="h-12" /></div>}
          <div className="space-y-2"><Label htmlFor="email">Correo electrónico</Label><Input id="email" name="email" type="email" autoComplete="email" required className="h-12" /></div>
          <div className="space-y-2"><Label htmlFor="password">Contraseña</Label><Input id="password" name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 6 : undefined} className="h-12" />{register && <p className="text-xs text-muted-foreground">Mínimo 6 caracteres.</p>}</div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy} className="h-12 w-full">{busy && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{busy ? 'Espera un momento…' : register ? 'Registrarme' : 'Iniciar sesión'}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">{register ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}<Link className="font-medium text-primary underline underline-offset-4" to={register ? '/auth' : '/registro'}>{register ? 'Inicia sesión' : 'Regístrate'}</Link></p>
      </>}
    </div>
  </main>;
}
