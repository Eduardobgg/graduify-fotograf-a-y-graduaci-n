import { describe, expect, it, vi, beforeEach } from 'vitest';
import { isAdministrator, signupMetadata } from '@/lib/auth';
import { updateProfileRole, verifyAdministrator } from '@/lib/profiles';
const { getUser, rpc, from } = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn(), from: vi.fn() }));
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ auth: { getUser }, rpc, from }) }));
beforeEach(() => { vi.clearAllMocks(); });
describe('Reglas de acceso de Graduify', () => {
  it('permite Usuarios para administrador', () => { expect(isAdministrator('administrador')).toBe(true); });
  it('deniega Usuarios para vendedor', () => { expect(isAdministrator('vendedor')).toBe(false); });
  it('guarda el nombre con la clave nombre al registrar', () => { expect(signupMetadata('  Eduardo  ')).toEqual({ nombre: 'Eduardo' }); });
  it('rechaza acceso sin sesión validada', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(verifyAdministrator()).rejects.toThrow('Inicia sesión');
    expect(rpc).not.toHaveBeenCalled();
  });
  it('rechaza cambios de rol cuando Supabase no autoriza al administrador', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'caller' } }, error: null });
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(updateProfileRole('target', 'administrador')).rejects.toThrow('Solo el administrador');
    expect(from).not.toHaveBeenCalled();
  });
  it('actualiza únicamente el rol solicitado después de autorización', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'caller' } }, error: null });
    rpc.mockResolvedValue({ data: true, error: null });
    const single = vi.fn().mockResolvedValue({ data: { id: 'target', rol: 'vendedor' }, error: null });
    const select = vi.fn(() => ({ single }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn(() => ({ eq }));
    from.mockReturnValue({ update });
    await expect(updateProfileRole('target', 'vendedor')).resolves.toMatchObject({ rol: 'vendedor' });
    expect(rpc).toHaveBeenCalledWith('es_admin');
    expect(from).toHaveBeenCalledWith('perfiles');
    expect(update).toHaveBeenCalledWith({ rol: 'vendedor' });
    expect(eq).toHaveBeenCalledWith('id', 'target');
  });
});
