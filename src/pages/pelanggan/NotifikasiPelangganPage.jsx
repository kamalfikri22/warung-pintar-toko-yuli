import { Megaphone, ShoppingBasket, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

const ICON_MAP = {
  price: { icon: Megaphone, bg: 'bg-[#FDF3DC]', fg: 'text-[#8A5A12]' },
  routine: { icon: ShoppingBasket, bg: 'bg-[#E6F4EC]', fg: 'text-[#145A41]' },
  promo: { icon: Tag, bg: 'bg-[#FDF3DC]', fg: 'text-[#8A5A12]' },
};

export default function NotifikasiPelangganPage() {
  const { notifications } = useStore();

  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
        <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
          Kabar & Notifikasi
        </h1>
      </header>

      <div className="space-y-3">
        {notifications.map((notif) => {
          const style = ICON_MAP[notif.type] || ICON_MAP.price;
          const Icon = style.icon;
          return (
            <article
              key={notif.id}
              className="bg-white border border-[#E8E0D1] rounded-2xl p-4 flex items-start gap-3.5 shadow-xs"
            >
              <div
                className={`w-11 h-11 rounded-2xl ${style.bg} ${style.fg} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-base font-extrabold text-[#1F2421]">
                  {notif.title}
                </h2>
                <p className="text-sm text-[#5C6460] leading-relaxed">
                  {notif.message}
                </p>
                <p className="text-xs font-bold text-[#145A41] pt-0.5">
                  {notif.time}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <Link
        to="/pelanggan/produk"
        className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-3.5 px-5 flex items-center justify-center hover:opacity-95 transition-opacity"
      >
        Lihat Semua Produk Toko Yuli
      </Link>
    </div>
  );
}
