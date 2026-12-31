import { BarChart3, Calculator, Home, LayoutGrid, Package } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const PEMILIK_TABS = [
  { to: '/pemilik/beranda', label: 'Beranda', icon: Home },
  { to: '/pemilik/kasir', label: 'Kasir', icon: Calculator },
  { to: '/pemilik/stok', label: 'Stok', icon: Package },
  { to: '/pemilik/laporan', label: 'Laporan', icon: BarChart3 },
  { to: '/pemilik/lainnya', label: 'Lainnya', icon: LayoutGrid },
];

export default function PemilikLayout() {
  return (
    <div className="flex-1 flex flex-col pb-24">
      <main className="flex-1">
        <Outlet />
      </main>

      <nav
        aria-label="Navigasi Pemilik Toko"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-[#E8E0D1] shadow-[0_-6px_20px_rgba(31,36,33,0.06)] px-2 py-2 z-40"
      >
        <ul className="grid grid-cols-5 gap-1">
          {PEMILIK_TABS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#E6F4EC] text-[#145A41] font-extrabold shadow-xs'
                      : 'text-[#5C6460] hover:bg-[#FBF7EE] font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 transition-transform duration-200 ${
                        isActive ? 'scale-110' : 'scale-100'
                      }`}
                      strokeWidth={2.2}
                    />
                    <span className="text-[11px] leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
