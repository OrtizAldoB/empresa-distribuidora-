import { useState } from 'react';

export default function Login({
  onLogin,
  onSwitchToRegister,
}: {
  onLogin: (email: string, password: string) => Promise<boolean>;
  onSwitchToRegister: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-[2rem] bg-white p-10 shadow-2xl shadow-slate-950/10">
      <div className="mb-8 text-center">
        <p className="text-sm uppercase tracking-[0.35em] text-blue-600">Distribuidora XYZ</p>
        <h1 className="mt-4 text-4xl font-semibold text-slate-900">Iniciar sesión</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-600">Correo</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="usuario@empresa.com"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="********"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-3xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Ingresando...' : 'Entrar'}
        </button>
      </form>
      <div className="mt-6 text-center text-sm text-slate-500 space-y-3">
        <p>¿Olvidaste tu contraseña? Contacta a soporte interno.</p>
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Crear cuenta
        </button>
      </div>
    </div>
  );
}
