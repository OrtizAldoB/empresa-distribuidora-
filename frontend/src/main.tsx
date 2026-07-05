import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { login, registro, fetchRoles, Usuario, Rol } from './services/api';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ClientesIndex from './pages/clientes/Index';
import Productos from './pages/Productos';
import Inventario from './pages/Inventario';
import Pedidos from './pages/Pedidos';
import Ventas from './pages/Ventas';
import Reportes from './pages/Reportes';
import Configuracion from './pages/Configuracion';

export type PageKey =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'clientes'
  | 'productos'
  | 'inventario'
  | 'pedidos'
  | 'ventas'
  | 'reportes'
  | 'configuracion';

function getStoredSession(): Usuario | null {
  try {
    return JSON.parse(sessionStorage.getItem('importadora-xyz-session') ?? 'null');
  } catch {
    return null;
  }
}

function saveSession(user: Usuario | null) {
  if (user) {
    sessionStorage.setItem('importadora-xyz-session', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('importadora-xyz-session');
  }
}

function App() {
  const [authUser, setAuthUser] = useState<Usuario | null>(null);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [page, setPage] = useState<PageKey>('landing');
  const [notification, setNotification] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedSession = getStoredSession();
    if (storedSession) {
      setAuthUser(storedSession);
      setPage('dashboard');
    }

    // Cargar roles
    fetchRoles()
      .then(setRoles)
      .catch(() => setNotification('Error al cargar roles'));
  }, []);

  const isLoggedIn = Boolean(authUser);

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await login(email, password);
      saveSession(response.usuario);
      setAuthUser(response.usuario);
      setPage('dashboard');
      setNotification('Has iniciado sesión correctamente.');
      return true;
    } catch (error: any) {
      setNotification(error.message || 'Error al iniciar sesión');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (
    name: string,
    email: string,
    password: string,
    confirm: string,
    role: string,
  ) => {
    setLoading(true);
    try {
      if (!name || !email || !password || !confirm) {
        setNotification('Completa todos los campos.');
        return false;
      }

      if (password !== confirm) {
        setNotification('Las contraseñas no coinciden.');
        return false;
      }

      // Buscar automáticamente el rol "cliente"
      const clienteRole = roles.find(
        (r) => r.nombre.toLowerCase() === 'cliente',
      );
      if (!clienteRole) {
        setNotification('Rol cliente no encontrado en la base de datos.');
        return false;
      }

      const response = await registro(name, email, password, clienteRole.id_rol);
      saveSession(response.usuario);
      setAuthUser(response.usuario);
      setPage('dashboard');
      setNotification('Cuenta creada y sesión iniciada.');
      return true;
    } catch (error: any) {
      setNotification(error.message || 'Error al registrar usuario');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (!isLoggedIn) {
      if (page === 'login') {
        return <Login onLogin={handleLogin} onSwitchToRegister={() => setPage('register')} />;
      }

      if (page === 'register') {
        return <Register onRegister={handleRegister} onSwitchToLogin={() => setPage('login')} />;
      }

      return <Landing onLogin={() => setPage('login')} onViewCatalog={() => setPage('login')} onRegister={() => setPage('register')} />;
    }

    switch (page) {
      case 'dashboard':
        return <Dashboard userName={authUser?.nombre ?? 'Usuario'} userRole={authUser?.nombre_rol ?? 'cliente'} />;
      case 'clientes':
        return <ClientesIndex />;
      case 'productos':
        return (
          <Productos
            userRole={authUser?.nombre_rol ?? 'cliente'}
            onNavigateVentas={() => setPage('ventas')}
          />
        );
      case 'inventario':
        return <Inventario />;
      case 'pedidos':
        return (
          <Pedidos
            userRole={authUser?.nombre_rol ?? 'cliente'}
            userName={authUser?.nombre ?? ''}
          />
        );
      case 'ventas':
        return <Ventas />;
      case 'reportes':
        return <Reportes />;
      case 'configuracion':
        return <Configuracion />;
      default:
        return <Dashboard userName={authUser?.nombre ?? 'Usuario'} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {isLoggedIn ? (
        <div className="mx-auto flex max-w-7xl gap-6 px-6 py-8">
          <Sidebar
            currentPage={page}
            onNavigate={(target) => setPage(target)}
            onLogout={() => {
              saveSession(null);
              setAuthUser(null);
              setPage('landing');
              setNotification('Sesión cerrada correctamente.');
            }}
            userName={authUser?.nombre ?? null}
            userRole={authUser?.nombre_rol ?? null}
          />

          <div className="flex-1 space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-950/5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Sistema ERP</p>
                  <h1 className="mt-3 text-3xl font-semibold text-slate-900">Distribuidora XYZ</h1>
                </div>
                <div className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">{authUser?.email}</div>
              </div>
            </div>

            {notification && (
              <div className="rounded-3xl border border-blue-200 bg-blue-50 p-4 text-blue-900 shadow-sm">
                {notification}
              </div>
            )}

            {renderContent()}
          </div>
        </div>
      ) : (
        <div className="bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.15),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_30%)] min-h-screen px-6 py-10">
          <header className="mx-auto flex max-w-6xl flex-col gap-6 rounded-[2rem] bg-white/90 p-6 shadow-2xl shadow-slate-950/10 backdrop-blur-sm md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-blue-600">Distribuidora XYZ</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">Sistema Web de Gestión Comercial</h1>
            </div>
            <nav className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <button type="button" onClick={() => setPage('landing')} className="rounded-full px-4 py-2 transition hover:bg-slate-100">
                Inicio
              </button>
              <button type="button" onClick={() => setPage('login')} className="rounded-full px-4 py-2 transition hover:bg-slate-100">
                Iniciar sesión
              </button>
              <button type="button" onClick={() => setPage('landing')} className="rounded-full bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
                Catálogo
              </button>
            </nav>
          </header>

          <main className="mx-auto mt-10 max-w-6xl"> 
            {renderContent()}
          </main>

          <footer className="mx-auto mt-16 max-w-6xl rounded-[2rem] bg-white/90 p-8 text-slate-600 shadow-2xl shadow-slate-950/10">
            <div className="grid gap-6 lg:grid-cols-4">
              <div>
                <p className="mb-3 font-semibold text-slate-900">Distribuidora XYZ</p>
                <p>Material escolar y de oficina con gestión inteligente.</p>
              </div>
              <div>
                <p className="mb-3 font-semibold text-slate-900">Contacto</p>
                <p>Av. Principal 123</p>
                <p>info@xyz.com</p>
              </div>
              <div>
                <p className="mb-3 font-semibold text-slate-900">Horario</p>
                <p>Lun - Vie: 8:00 - 18:00</p>
              </div>
              <div>
                <p className="mb-3 font-semibold text-slate-900">Redes</p>
                <p>Facebook / Instagram / WhatsApp</p>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
