import {
  ArrowLeft,
  Banknote,
  Bike,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Home,
  Landmark,
  ShoppingBasket,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

const PAYMENT_OPTIONS = [
  { id: 'Tunai saat diantar', label: 'Tunai', desc: 'Bayar ke kurir', icon: Banknote },
  { id: 'Transfer', label: 'Transfer', desc: 'QRIS / Bank', icon: Landmark },
  { id: 'Kasbon', label: 'Kasbon', desc: 'Catat warung', icon: BookOpen },
];

export default function KeranjangPelangganPage() {
  const {
    customer,
    cartItems,
    addToCart,
    decrementCart,
    cartTotalPrice,
    remainingForDelivery,
    isDeliveryEligible,
    minOrderDelivery,
    placeOrder,
  } = useStore();

  const [addressNote, setAddressNote] = useState(
    customer.address || 'Gang Melati No. 5, dekat pos ronda'
  );
  const [paymentMethod, setPaymentMethod] = useState('Tunai saat diantar');
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const progressPercent = Math.min(
    100,
    Math.round((cartTotalPrice / minOrderDelivery) * 100)
  );

  const handleCheckout = async () => {
    if (!isDeliveryEligible || cartItems.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const order = await placeOrder({ addressNote, paymentMethod });
      setSubmittedOrder(order);
    } catch (err) {
      setSubmitError(err?.message || 'Gagal mengirim pesanan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Layar Pesanan Terkirim!
  if (submittedOrder) {
    return (
      <div className="px-5 pt-8 pb-10 space-y-5 animate-sheet-up">
        <div className="text-center space-y-2.5">
          <div className="w-16 h-16 rounded-full bg-[#E6F4EC] text-[#145A41] flex items-center justify-center mx-auto ring-4 ring-[#E6F4EC]/50 shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#145A41]">
            Toko Yuli
          </p>
          <h1 className="text-[28px] font-extrabold text-[#1F2421] leading-tight">
            Pesanan Terkirim!
          </h1>
          <p className="text-sm text-[#5C6460] max-w-xs mx-auto">
            Ibu Yuli sudah menerima pesanan Anda dan sedang menyiapkan belanjaan.
          </p>
        </div>

        <div className="bg-white border border-[#E8E0D1] rounded-2xl p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#F3ECE0] pb-3">
            <h2 className="text-base font-extrabold text-[#1F2421]">
              Ringkasan Pesan Antar
            </h2>
            <span className="px-3 py-1 rounded-full bg-[#E6F4EC] text-[#145A41] text-xs font-bold">
              15–30 menit
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#5C6460]">Belanjaan</span>
              <span className="font-bold text-[#1F2421] text-right">
                {submittedOrder.items
                  .map((i) => `${i.name} (${i.quantity}x)`)
                  .join(', ')}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C6460]">Cara Bayar</span>
              <span className="font-bold text-[#1F2421]">
                {submittedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C6460]">Alamat Antar</span>
              <span className="font-bold text-[#1F2421] text-right">
                {submittedOrder.address}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F3ECE0] flex items-center justify-between">
            <span className="text-sm font-bold text-[#5C6460]">Total Bayar</span>
            <span className="text-xl font-extrabold text-[#145A41]">
              {formatRupiah(submittedOrder.total)}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <Link
            to="/pelanggan/pesanan"
            className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 flex items-center justify-center gap-2 shadow-md hover:opacity-95 active:scale-95 transition-all"
          >
            <ClipboardList className="w-5 h-5" />
            Lihat Status Pesanan
          </Link>
          <Link
            to="/pelanggan/beranda"
            className="w-full rounded-full bg-white border border-[#E8E0D1] text-[#1F2421] font-bold text-base py-3.5 px-5 flex items-center justify-center gap-2 hover:bg-[#F3ECE0] active:scale-95 transition-all"
          >
            <Home className="w-5 h-5" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pt-6 pb-8 space-y-4 animate-fade-in">
      {/* Header */}
      <header className="flex items-center gap-3">
        <Link
          to="/pelanggan/produk"
          aria-label="Kembali ke daftar produk"
          className="w-11 h-11 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center text-[#1F2421] shadow-xs hover:bg-[#F3ECE0] active:scale-95 transition-all shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
          <h1 className="text-2xl font-extrabold text-[#1F2421] leading-tight">
            Keranjang Antar
          </h1>
        </div>
      </header>

      {/* Bilah progres minimal pemesanan antar Rp 30.000 */}
      <div
        className={`rounded-2xl p-4 border space-y-2.5 shadow-sm ${
          isDeliveryEligible
            ? 'bg-gradient-to-br from-[#E6F4EC] to-[#F4FAF6] border-[#CFE6D8]'
            : 'bg-gradient-to-br from-[#FDF3DC] to-[#FCE9C3] border-[#F5C451]/60'
        }`}
      >
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <Bike
            className={`w-5 h-5 shrink-0 ${
              isDeliveryEligible ? 'text-[#145A41]' : 'text-[#8A5A12]'
            }`}
          />
          <span className={isDeliveryEligible ? 'text-[#145A41]' : 'text-[#8A5A12]'}>
            {isDeliveryEligible
              ? 'Gratis antar! Minimal belanja Rp 30.000 terpenuhi'
              : `Belanja ${formatRupiah(remainingForDelivery)} lagi untuk bisa diantar`}
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/80 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isDeliveryEligible ? 'bg-[#145A41]' : 'bg-[#B97222]'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <p className="text-xs font-semibold text-[#5C6460]">
          Minimal pemesanan antar adalah {formatRupiah(minOrderDelivery)}
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-3 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-[#FBF7EE] text-[#145A41] flex items-center justify-center mx-auto">
            <ShoppingBasket className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1F2421]">
            Keranjang masih kosong
          </h2>
          <p className="text-sm text-[#5C6460]">
            Pilih kebutuhan harian atau paket promo dulu dari daftar produk.
          </p>
          <Link
            to="/pelanggan/produk"
            className="inline-flex items-center justify-center rounded-full bg-[#145A41] text-white font-bold text-sm px-6 py-3 shadow-sm active:scale-95 transition-all"
          >
            Pilih Produk Sekarang
          </Link>
        </div>
      ) : (
        <>
          {/* Daftar barang & paket promo */}
          <div className="space-y-2.5">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl p-4 border flex items-center justify-between gap-3 shadow-sm ${
                  item.isPromo
                    ? 'bg-[#FDF3DC]/65 border-[#F5C451]/70'
                    : 'bg-white border-[#E8E0D1]'
                }`}
              >
                <div className="min-w-0">
                  {item.isPromo && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E6F4EC] text-[#145A41] text-[11px] font-bold mb-1">
                      Promo Bundling
                    </span>
                  )}
                  <p className="text-base font-extrabold text-[#1F2421] leading-snug">
                    {item.name}
                  </p>
                  <p className="text-sm font-bold text-[#145A41] mt-0.5">
                    {formatRupiah(item.price)}
                  </p>
                </div>

                <QuantityStepper
                  value={item.quantity}
                  itemName={item.name}
                  onDecrement={() => decrementCart(item.id)}
                  onIncrement={() => addToCart(item.id)}
                />
              </div>
            ))}
          </div>

          {/* Catatan Alamat */}
          <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2 shadow-sm">
            <label
              htmlFor="checkout-address"
              className="block text-sm font-extrabold text-[#1F2421]"
            >
              Catatan Alamat
            </label>
            <textarea
              id="checkout-address"
              rows={2}
              value={addressNote}
              onChange={(e) => setAddressNote(e.target.value)}
              placeholder="Contoh: Rumah Bu Sari RT 03, pagar hijau"
              className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold text-[#1F2421] focus:outline-none focus:border-[#145A41] resize-none"
            />
          </div>

          {/* Pilihan Cara Bayar (Selectable Cards: Tunai / Transfer / Kasbon) */}
          <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2.5 shadow-sm">
            <p className="text-sm font-extrabold text-[#1F2421]">Pilih Cara Bayar</p>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_OPTIONS.map(({ id, label, desc, icon: Icon }) => {
                const selected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`rounded-2xl py-3 px-2 border text-center flex flex-col items-center gap-1 active:scale-95 transition-all ${
                      selected
                        ? 'bg-[#E6F4EC] border-2 border-[#145A41] text-[#145A41] shadow-xs'
                        : 'bg-[#FBF7EE] border-[#E8E0D1] text-[#1F2421]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-extrabold">{label}</span>
                    <span className="text-[10px] font-medium text-[#5C6460] leading-tight">
                      {desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan & Tombol Pesan Antar */}
          <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#5C6460]">
                Total Belanja
              </span>
              <span className="text-2xl font-extrabold text-[#1F2421]">
                {formatRupiah(cartTotalPrice)}
              </span>
            </div>

            {submitError && (
              <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
                {submitError}
              </p>
            )}

            <button
              type="button"
              disabled={!isDeliveryEligible || isSubmitting}
              onClick={handleCheckout}
              className={`w-full rounded-full py-4 px-5 text-base font-bold flex items-center justify-center gap-2 transition-all active:scale-95 ${
                isDeliveryEligible && !isSubmitting
                  ? 'bg-gradient-to-r from-[#145A41] to-[#1D7756] text-white shadow-md hover:opacity-95'
                  : 'bg-[#F3ECE0] text-[#8A8478] cursor-not-allowed'
              }`}
            >
              <Bike className="w-5 h-5" />
              {isSubmitting ? 'Mengirim Pesanan...' : 'Pesan Antar'}
            </button>

            {!isDeliveryEligible && (
              <p className="text-xs font-bold text-center text-[#8A5A12]">
                Tambah {formatRupiah(remainingForDelivery)} lagi agar tombol Pesan Antar aktif.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
