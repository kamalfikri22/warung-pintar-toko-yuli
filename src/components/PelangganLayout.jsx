import { Bell, ClipboardList, Home, Store } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const PELANGGAN_TABS = [
  { to: '/pelanggan/beranda', label: 'Beranda', icon: Home },
  { to: '/pelanggan/produk', label: 'Produk', icon: Store },
  { to: '/pelanggan/pesanan', label: 'Pesanan', icon: ClipboardList, showCartBadge: true },
  { to: '/pelanggan/notifikasi', label: 'Notifikasi', icon: Bell },
];

export default function PelangganLayout() {
  const { cartTotalCount } = useStore();

  return (
    <div className="flex-1 flex flex-col pb-24">
      <main className="flex-1">
        <Outlet />
      </main>

      <nav
        aria-label="Navigasi Pelanggan"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-[#E8E0D1] shadow-[0_-6px_20px_rgba(31,36,33,0.06)] px-2 py-2 z-40"
      >
        <ul className="grid grid-cols-4 gap-1">
          {PELANGGAN_TABS.map(({ to, label, icon: Icon, showCartBadge }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#E6F4EC] text-[#145A41] font-extrabold shadow-xs'
                      : 'text-[#5C6460] hover:bg-[#FBF7EE] font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="relative">
                      <Icon
                        className={`w-5 h-5 transition-transform duration-200 ${
                          isActive ? 'scale-110' : 'scale-100'
                        }`}
                        strokeWidth={2.2}
                      />
                      {showCartBadge && cartTotalCount > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#145A41] text-white text-[11px] font-bold flex items-center justify-center">
                          {cartTotalCount}
                        </span>
                      )}
                    </div>
                    <span className="text-xs leading-none">{label}</span>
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
