import {
  Bike,
  CheckCircle2,
  Clock,
  Plus,
  ShoppingBasket,
  Sparkles,
  Store,
  Tag,
  UserRound,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductThumbnail from '../../components/ProductThumbnail';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

export default function BerandaPelangganPage() {
  const { customer, products, promos, storeInfo, isStoreOpen, addToCart } = useStore();
  const [selectedPromo, setSelectedPromo] = useState(null);
  const [promoQty, setPromoQty] = useState(1);
  const [promoAddedToast, setPromoAddedToast] = useState(false);
  const [quickToast, setQuickToast] = useState('');

  const featuredProducts = products.slice(0, 3);
  const activePromos = promos.filter((p) => p.status !== 'nonaktif');

  const handleOpenPromo = (promo) => {
    setPromoQty(1);
    setPromoAddedToast(false);
    setSelectedPromo(promo);
  };

  const handleQuickGrabPromo = (e, promo) => {
    e.stopPropagation();
    if (!isStoreOpen) return;
    addToCart(promo.id, 1);
    setQuickToast(`"${promo.name}" masuk ke keranjang!`);
    setTimeout(() => setQuickToast(''), 2500);
  };

  const handleAddPromoToCart = () => {
    if (!selectedPromo) return;
    addToCart(selectedPromo.id, promoQty);
    setPromoAddedToast(true);
  };

  return (
    <div className="px-5 pt-5 pb-8 space-y-5 animate-fade-in">
      {/* Hero Banner Hijau Tua dengan Dekorasi Blur & Pulsing Status */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#145A41] via-[#17684B] to-[#1E7E5B] rounded-3xl p-5 text-white shadow-md space-y-4">
        <div className="pointer-events-none absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10 blur-xs" />
        <div className="pointer-events-none absolute -left-8 -bottom-12 w-28 h-28 rounded-full bg-[#F5C451]/15" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs text-white flex items-center justify-center ring-2 ring-white/25 shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white/80">
                Selamat datang di {storeInfo.name}
              </p>
              <h1 className="text-xl font-extrabold text-white truncate">
                Halo, {customer.name || 'Tetangga'}!
              </h1>
            </div>
          </div>

          <Link
            to="/pelanggan/masuk"
            title="Ubah data pelanggan"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 active:scale-95 transition-all"
          >
            <UserRound className="w-5 h-5" />
          </Link>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold ${
              isStoreOpen
                ? 'bg-white text-[#145A41]'
                : 'bg-[#FEF3F2] text-[#B42318]'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {isStoreOpen && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1B8A5A] opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isStoreOpen ? 'bg-[#145A41]' : 'bg-[#B42318]'
                }`}
              />
            </span>
            {isStoreOpen ? 'Toko Buka' : 'Toko Sedang Tutup'}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-xs font-semibold text-white/95">
            <Clock className="w-3.5 h-3.5 text-[#F5C451]" />
            {storeInfo.openRange}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-xs font-semibold text-white/95">
            <Bike className="w-3.5 h-3.5 text-[#F5C451]" />
            Antar 15–30 mnt
          </span>
        </div>
      </section>

      {!isStoreOpen && (
        <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-2xl p-4 text-sm font-bold text-[#B42318] shadow-xs">
          Toko Sedang Tutup — Pemesanan antar sementara dinonaktifkan hingga toko buka kembali.
        </div>
      )}

      {quickToast && (
        <div className="bg-[#E6F4EC] border border-[#CFE6D8] text-[#145A41] rounded-2xl p-3.5 flex items-center gap-2 text-sm font-bold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{quickToast}</span>
        </div>
      )}

      {/* Section Paket Bundling Hemat (Horizontal Scroll Voucher) */}
      {activePromos.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#B97222]" />
              <h2 className="text-lg font-extrabold text-[#1F2421]">
                Paket Bundling Hemat
              </h2>
            </div>
            <span className="text-xs font-bold text-[#8A5A12] bg-[#FDF3DC] px-2.5 py-1 rounded-full">
              {activePromos.length} promo
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {activePromos.map((promo) => (
              <article
                key={promo.id}
                onClick={() => handleOpenPromo(promo)}
                className="min-w-[275px] max-w-[295px] shrink-0 cursor-pointer relative overflow-hidden bg-gradient-to-br from-[#FFFDF7] via-[#FDF6E4] to-[#FCEBC6] border-2 border-dashed border-[#F5C451] rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md active:scale-[0.99] transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#145A41] text-white text-[11px] font-extrabold">
                    <Tag className="w-3 h-3" />
                    HEMAT {formatRupiah(promo.savings)}
                  </span>
                  <span className="text-[11px] font-bold text-[#8A5A12]">
                    Klik detail →
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#1F2421] leading-snug">
                    {promo.name}
                  </h3>
                  <p className="text-xs text-[#5C6460] line-clamp-2 mt-0.5">
                    {promo.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div>
                    {promo.originalPrice > promo.price && (
                      <p className="text-xs text-[#8A8478] line-through">
                        {formatRupiah(promo.originalPrice)}
                      </p>
                    )}
                    <p className="text-lg font-extrabold text-[#145A41]">
                      {formatRupiah(promo.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!isStoreOpen}
                    onClick={(e) => handleQuickGrabPromo(e, promo)}
                    className={`rounded-full px-3.5 py-2 text-xs font-extrabold flex items-center gap-1 shadow-sm active:scale-95 transition-all ${
                      isStoreOpen
                        ? 'bg-[#145A41] text-white hover:opacity-95'
                        : 'bg-[#F3ECE0] text-[#8A8478] cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
                    Ambil Paket
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Kartu Waktunya Belanja Rutin */}
      <section className="bg-gradient-to-br from-[#E6F4EC] via-[#EEF8F2] to-[#F5FBF7] border border-[#CFE6D8] rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[#145A41]">
              Waktunya Belanja Rutin
            </h2>
            <p className="text-sm text-[#1F2421]/80 leading-relaxed">
              Biasanya <strong>Minyak Goreng 1L</strong> dan <strong>Gula Pasir 1kg</strong> habis minggu ini.
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-white text-[#145A41] flex items-center justify-center shrink-0 shadow-sm">
            <ShoppingBasket className="w-5 h-5" />
          </div>
        </div>

        {isStoreOpen ? (
          <Link
            to="/pelanggan/produk"
            className="w-full rounded-full bg-gradient-to-r from-[#145A41] to-[#1B7454] text-white font-bold text-base py-3.5 px-5 flex items-center justify-center gap-2 shadow-md hover:opacity-95 active:scale-95 transition-all"
          >
            <Bike className="w-5 h-5" />
            Pesan Sekarang
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="w-full rounded-full bg-[#F3ECE0] text-[#8A8478] font-bold text-base py-3.5 px-5 flex items-center justify-center gap-2 cursor-not-allowed"
          >
            <Bike className="w-5 h-5" />
            Toko Sedang Tutup
          </button>
        )}
      </section>

      {/* Seksi Harga Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1F2421]">Harga Terbaru</h2>
          <Link
            to="/pelanggan/produk"
            className="text-sm font-bold text-[#145A41] hover:underline"
          >
            Lihat semua →
          </Link>
        </div>

        <div className="bg-white border border-[#E8E0D1] rounded-2xl divide-y divide-[#F3ECE0] shadow-sm">
          {featuredProducts.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-[#E8E0D1]/60">
                  <ProductThumbnail
                    name={item.name}
                    category={item.category}
                    isOutOfStock={item.stock <= 0}
                    iconSize="w-5 h-5"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-base font-bold text-[#1F2421] truncate">
                      {item.name}
                    </p>
                    {item.isNewPrice && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#8A5A12] text-[10px] font-bold shrink-0">
                        Baru
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5C6460] mt-0.5">
                    {item.category} • Stok {item.stock} {item.unit}
                  </p>
                </div>
              </div>
              <span className="text-base font-extrabold text-[#145A41] shrink-0">
                {formatRupiah(item.price)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Detail Promo */}
      {selectedPromo && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setSelectedPromo(null)}
        >
          <div
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF3DC] text-[#8A5A12] text-xs font-extrabold">
                  Detail Promo Hari Ini
                </span>
                <h3 className="text-xl font-extrabold text-[#1F2421] mt-1">
                  {selectedPromo.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail promo"
                onClick={() => setSelectedPromo(null)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#5C6460]">{selectedPromo.description}</p>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wide text-[#5C6460]">
                Isi Paket Hemat
              </p>
              {selectedPromo.items?.map((sub) => (
                <div key={sub.name} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-bold text-[#1F2421]">{sub.name}</p>
                    <p className="text-xs text-[#5C6460]">{sub.qty}</p>
                  </div>
                  <span className="text-xs text-[#8A8478] line-through">
                    {formatRupiah(sub.price)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-[#F3ECE0] flex items-center justify-between">
                <span className="text-sm font-bold text-[#1F2421]">Jumlah Paket</span>
                <QuantityStepper
                  value={promoQty}
                  itemName={selectedPromo.name}
                  onDecrement={() => setPromoQty((q) => Math.max(1, q - 1))}
                  onIncrement={() => setPromoQty((q) => q + 1)}
                />
              </div>
            </div>

            {promoAddedToast ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#E6F4EC] text-[#145A41] text-sm font-bold">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    {promoQty}x {selectedPromo.name} ditambahkan ke keranjang!
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/pelanggan/produk"
                    className="rounded-full bg-white border border-[#E8E0D1] text-[#1F2421] font-bold text-sm py-3 text-center"
                  >
                    Tambah Produk Lain
                  </Link>
                  <Link
                    to="/pelanggan/keranjang"
                    className="rounded-full bg-[#145A41] text-white font-bold text-sm py-3 text-center"
                  >
                    Buka Keranjang
                  </Link>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={!isStoreOpen}
                onClick={handleAddPromoToCart}
                className={`w-full rounded-full font-bold text-base py-4 px-5 shadow-md transition-all active:scale-95 ${
                  isStoreOpen
                    ? 'bg-[#145A41] text-white hover:opacity-95'
                    : 'bg-[#F3ECE0] text-[#8A8478] cursor-not-allowed'
                }`}
              >
                {isStoreOpen
                  ? `Tambah Paket ke Keranjang • ${formatRupiah(selectedPromo.price * promoQty)}`
                  : 'Toko Sedang Tutup'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
