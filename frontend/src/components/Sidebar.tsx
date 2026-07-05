type PageKey = 'landing' | 'login' | 'dashboard' | 'clientes' | 'productos' | 'inventario' | 'pedidos' | 'ventas' | 'reportes' | 'configuracion';

const allMenuItems: Array<{ key: PageKey; label: string; icon: string }> = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'clientes', label: 'Clientes', icon: '👥' },
  { key: 'productos', label: 'Productos', icon: '📦' },
  { key: 'inventario', label: 'Inventario', icon: '📊' },
  { key: 'pedidos', label: 'Pedidos', icon: '📝' },
  { key: 'ventas', label: 'Ventas', icon: '💰' },
  { key: 'reportes', label: 'Reportes', icon: '📈' },
  { key: 'configuracion', label: 'Configuración', icon: '⚙️' },
];

const rolePermissions: Record<string, PageKey[]> = {
  administrador: ['dashboard', 'clientes', 'productos', 'inventario', 'pedidos', 'ventas', 'reportes', 'configuracion'],
  gerente: ['dashboard', 'clientes', 'productos', 'inventario', 'pedidos', 'ventas', 'reportes'],
  vendedor: ['dashboard', 'clientes', 'productos', 'ventas', 'pedidos'],
  'encargado de almacén': ['dashboard', 'inventario', 'pedidos', 'productos'],
  cliente: ['dashboard', 'productos', 'pedidos'],
};

export default function Sidebar({
  currentPage,
  onNavigate,
  onLogout,
  userName,
  userRole,
}: {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  onLogout: () => void;
  userName: string | null;
  userRole: string | null;
}) {
  const allowedPages = rolePermissions[userRole ?? 'cliente'] ?? rolePermissions.cliente;
  const menuItems = allMenuItems.filter((item) => allowedPages.includes(item.key));

  return (
    <aside className="hidden w-72 shrink-0 rounded-[2rem] border border-slate-800 bg-white/95 p-6 shadow-xl shadow-slate-950/10 lg:block">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-xl text-white">X</div>
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Distribuidora</p>
          <p className="text-lg font-semibold text-slate-900">XYZ</p>
        </div>
      </div>

      <div className="mb-8 rounded-3xl bg-slate-100 p-4">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Usuario</p>
        <p className="mt-2 text-sm font-semibold text-slate-900">{userName || 'Invitado'}</p>
        <p className="text-xs text-slate-500">Rol: {userRole || 'Invitado'}</p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const label = item.key === 'productos' && userRole === 'cliente' ? 'Catálogo' : item.label;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-left text-sm font-medium transition ${
                currentPage === item.key
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{item.icon}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-10 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center rounded-3xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
