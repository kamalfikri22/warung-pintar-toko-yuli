import { ChevronRight, PhoneCall, ShoppingBag, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STORE_INFO } from '../data/mockData';

export default function WelcomePage() {
  return (
    <div className="flex-1 flex flex-col justify-between px-5 pt-6 pb-8">
      <div className="space-y-6">
        {/* Banner ilustrasi warung */}
        <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 shadow-sm">
          <div className="relative rounded-xl bg-gradient-to-br from-[#E6F4EC] via-[#FBF7EE] to-[#FDF3DC] h-44 flex flex-col items-center justify-center overflow-hidden border border-[#E8E0D1]/70">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-sm border border-[#E8E0D1] flex items-center justify-center mb-3">
              <Store className="w-11 h-11 text-[#145A41]" strokeWidth={2} />
            </div>
            <p className="text-sm font-bold text-[#145A41]">
              Warung Kelontong Tetangga
            </p>
            <p className="text-xs text-[#5C6460] mt-0.5">
              Buka setiap hari • {STORE_INFO.openHours}
            </p>
          </div>
        </div>

        {/* Lencana & Judul */}
        <div className="text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E6F4EC] text-[#145A41] text-xs font-bold">
            <Store className="w-3.5 h-3.5" />
            {STORE_INFO.tagline}
          </span>
          <h1 className="text-[28px] font-extrabold text-[#1F2421] leading-tight">
            Selamat datang di Toko Yuli
          </h1>
          <p className="text-base text-[#5C6460]">
            Pilih peran Anda untuk mulai menggunakan aplikasi.
          </p>
        </div>

        {/* 2 Kartu Pilihan Besar */}
        <div className="space-y-3.5">
          <Link
            to="/pemilik/login"
            className="flex items-center gap-4 bg-white border border-[#E8E0D1] rounded-2xl p-4 shadow-sm hover:border-[#145A41] active:scale-[0.99] transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E6F4EC] text-[#145A41] flex items-center justify-center shrink-0">
              <Store className="w-7 h-7" strokeWidth={2.2} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-extrabold text-[#1F2421]">
                Saya Pemilik Toko
              </h2>
              <p className="text-sm text-[#5C6460] leading-snug mt-0.5">
                Catat jualan, cek stok barang, dan kelola kasbon tetangga.
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#E6F4EC] text-[#145A41] flex items-center justify-center shrink-0">
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </div>
          </Link>

          <Link
            to="/pelanggan/masuk"
            className="flex items-center gap-4 bg-white border border-[#E8E0D1] rounded-2xl p-4 shadow-sm hover:border-[#145A41] active:scale-[0.99] transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#FDF3DC] text-[#8A5A12] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-7 h-7" strokeWidth={2.2} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-extrabold text-[#1F2421]">
                Saya Pelanggan
              </h2>
              <p className="text-sm text-[#5C6460] leading-snug mt-0.5">
                Lihat harga terbaru, promo hari ini, dan pesan antar ke rumah.
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#FDF3DC] text-[#8A5A12] flex items-center justify-center shrink-0">
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </div>
          </Link>
        </div>
      </div>

      {/* Footer bantuan */}
      <footer className="pt-8 text-center">
        <a
          href={`https://wa.me/${STORE_INFO.phone}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C6460] hover:text-[#145A41] transition-colors"
        >
          <PhoneCall className="w-4 h-4 text-[#145A41]" />
          Butuh bantuan? Hubungi pemilik toko
        </a>
      </footer>
    </div>
  );
}
