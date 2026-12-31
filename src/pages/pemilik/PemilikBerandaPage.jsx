import {
  AlertTriangle,
  Bike,
  BookOpen,
  CheckCircle2,
  LogOut,
  Settings,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

export default function PemilikBerandaPage() {
  const navigate = useNavigate();
  const {
    storeInfo,
    isStoreOpen,
    toggleStoreOpen,
    updateStoreSettings,
    logoutOwner,
    todayRevenue,
    totalKasbon,
    lowStockCount,
    orders,
    updateOrderStatus,
  } = useStore();

  const [showSettings, setShowSettings] = useState(false);
  const [storeNameInput, setStoreNameInput] = useState(storeInfo.name || 'Toko Yuli');
  const [storePhoneInput, setStorePhoneInput] = useState(
    storeInfo.rawPhone || '081234567890'
  );
  const [jamBukaInput, setJamBukaInput] = useState(storeInfo.jamBuka || '07:00');
  const [jamTutupInput, setJamTutupInput] = useState(storeInfo.jamTutup || '21:00');
  const [minOrderInput, setMinOrderInput] = useState(
    String(storeInfo.minDeliveryOrder || 30000)
  );
  const [newPinInput, setNewPinInput] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [settingsToast, setSettingsToast] = useState('');

  const incomingOrders = orders.filter((o) => o.status !== 'selesai');
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const handleOpenSettings = () => {
    setStoreNameInput(storeInfo.name || 'Toko Yuli');
    setStorePhoneInput(storeInfo.rawPhone || '081234567890');
    setJamBukaInput(storeInfo.jamBuka || '07:00');
    setJamTutupInput(storeInfo.jamTutup || '21:00');
    setMinOrderInput(String(storeInfo.minDeliveryOrder || 30000));
    setNewPinInput('');
    setSettingsError('');
    setShowSettings(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsError('');
    if (newPinInput && !/^\d{4}$/.test(newPinInput)) {
      setSettingsError('PIN baru harus terdiri dari 4 angka.');
      return;
    }
    try {
      await updateStoreSettings({
        name: storeNameInput,
        rawPhone: storePhoneInput,
        jamBuka: jamBukaInput,
        jamTutup: jamTutupInput,
        minDeliveryOrder: minOrderInput,
        ...(newPinInput ? { newPin: newPinInput } : {}),
      });
      setShowSettings(false);
      setSettingsToast('Pengaturan toko berhasil disimpan!');
      setTimeout(() => setSettingsToast(''), 3000);
    } catch (err) {
      setSettingsError(err?.message || 'Gagal menyimpan pengaturan toko.');
    }
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-5 animate-fade-in">
      {/* Header hangat + Avatar warung + Pulsing Live Status + Tombol Pengaturan */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#145A41] to-[#1E7E5B] text-white flex items-center justify-center ring-4 ring-[#E6F4EC] shadow-sm shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#5C6460] truncate">
              {todayLabel} • Siap melayani hari ini
            </p>
            <h1 className="text-xl font-extrabold text-[#1F2421] leading-tight truncate">
              Halo, Bu Yuli!
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleStoreOpen}
            className={`px-3 py-2 rounded-full text-xs font-extrabold border shadow-xs flex items-center gap-1.5 active:scale-95 transition-all ${
              isStoreOpen
                ? 'bg-[#E6F4EC] border-[#145A41]/25 text-[#145A41]'
                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'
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
            {isStoreOpen ? 'Buka' : 'Tutup'}
          </button>

          <button
            type="button"
            onClick={handleOpenSettings}
            aria-label="Pengaturan Toko"
            className="w-10 h-10 rounded-full bg-white border border-[#E8E0D1] text-[#1F2421] flex items-center justify-center shadow-xs hover:bg-[#F3ECE0] active:scale-95 transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {settingsToast && (
        <div className="bg-[#E6F4EC] border border-[#CFE6D8] text-[#145A41] rounded-2xl p-3.5 flex items-center gap-2 text-sm font-bold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{settingsToast}</span>
        </div>
      )}

      {/* Kartu Omzet Hari Ini dengan Dekorasi Abstrak & Mini Sparkline */}
      <section className="space-y-3">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#145A41] via-[#17684B] to-[#1E7E5B] rounded-2xl p-5 shadow-md text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10 blur-xs" />
          <div className="pointer-events-none absolute right-14 -bottom-12 w-28 h-28 rounded-full bg-[#F5C451]/15" />

          <div className="relative flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold text-white/95">
                <TrendingUp className="w-3.5 h-3.5 text-[#F5C451]" />
                Omzet Hari Ini
              </div>
              <p className="text-3xl font-extrabold tracking-tight text-white animate-fade-in pt-0.5">
                {formatRupiah(todayRevenue)}
              </p>
              <p className="text-xs text-white/80 font-medium">
                Terhitung dari kasir &amp; pesanan antar selesai
              </p>
            </div>

            <svg
              viewBox="0 0 88 38"
              className="w-20 h-10 shrink-0 self-end opacity-80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 32 L18 24 L32 27 L48 16 L64 19 L84 5"
                stroke="#F5C451"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 32 L18 24 L32 27 L48 16 L64 19 L84 5 L84 36 L4 36 Z"
                fill="url(#sparkGrad)"
              />
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5C451" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F5C451" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Kartu Statistik: Total Kasbon & Stok Menipis */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/pemilik/lainnya"
            className="relative overflow-hidden bg-gradient-to-br from-[#FDF3DC] to-[#FCE8C0] border border-[#F5C451]/70 rounded-2xl p-4 space-y-1 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <BookOpen className="pointer-events-none absolute -right-2 -bottom-2 w-16 h-16 text-[#8A5A12] opacity-10" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#8A5A12]">
                Total Kasbon
              </span>
              <BookOpen className="w-4 h-4 text-[#8A5A12]" />
            </div>
            <p className="text-xl font-extrabold text-[#1F2421]">
              {formatRupiah(totalKasbon)}
            </p>
            <p className="text-xs font-bold text-[#8A5A12]">Lihat catatan →</p>
          </Link>

          <Link
            to="/pemilik/stok"
            className="relative overflow-hidden bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-1 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#145A41] active:scale-95 transition-all"
          >
            <AlertTriangle className="pointer-events-none absolute -right-2 -bottom-2 w-16 h-16 text-[#B97222] opacity-10" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#5C6460]">
                Stok Menipis
              </span>
              <AlertTriangle className="w-4 h-4 text-[#B97222]" />
            </div>
            <p className="text-xl font-extrabold text-[#B97222]">
              {lowStockCount} barang
            </p>
            <p className="text-xs font-bold text-[#145A41]">Cek stok (≤ 5) →</p>
          </Link>
        </div>
      </section>

      {/* Pesanan Antar Masuk */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1F2421]">
            Pesanan Antar Masuk
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#E6F4EC] text-[#145A41] text-xs font-extrabold">
            {incomingOrders.length} aktif
          </span>
        </div>

        {incomingOrders.length === 0 ? (
          <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-3 shadow-sm">
            <svg
              viewBox="0 0 120 76"
              className="w-28 h-20 mx-auto"
              fill="none"
              aria-hidden="true"
            >
              <rect x="16" y="24" width="88" height="40" rx="10" fill="#FBF7EE" stroke="#E8E0D1" strokeWidth="2" />
              <path d="M12 26 L22 12 H98 L108 26 Z" fill="#E6F4EC" stroke="#145A41" strokeWidth="2" strokeLinejoin="round" />
              <rect x="48" y="38" width="24" height="26" rx="4" fill="#FDF3DC" stroke="#8A5A12" strokeWidth="1.8" />
              <circle cx="92" cy="54" r="10" fill="#145A41" />
              <path d="M88 54 L91 57 L97 51" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="space-y-1">
              <p className="text-base font-extrabold text-[#1F2421]">
                Belum ada pesanan masuk saat ini
              </p>
              <p className="text-sm text-[#5C6460]">
                Pesanan baru dari pelanggan akan langsung muncul di sini.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {incomingOrders.map((order) => {
              const initial = (order.customerName || 'P').trim().charAt(0).toUpperCase();
              const isDelivering = order.status === 'diantar';
              return (
                <article
                  key={order.id}
                  className={`bg-white border border-[#E8E0D1] border-l-4 ${
                    isDelivering ? 'border-l-[#145A41]' : 'border-l-[#F5C451]'
                  } rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md transition-all animate-sheet-up`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#E6F4EC] text-[#145A41] font-extrabold text-base flex items-center justify-center shrink-0">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-[#1F2421] truncate">
                            {order.customerName}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                              isDelivering
                                ? 'bg-[#E6F4EC] text-[#145A41]'
                                : 'bg-[#FDF3DC] text-[#8A5A12]'
                            }`}
                          >
                            {isDelivering ? 'Sedang Diantar' : 'Pesanan Baru'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C6460] mt-0.5 leading-snug">
                          {order.address}
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-[#FBF7EE] border border-[#E8E0D1] text-xs font-bold text-[#1F2421] shrink-0">
                      {String(order.paymentMethod || '').toLowerCase().includes('kasbon')
                        ? 'Kasbon'
                        : 'Tunai'}
                    </span>
                  </div>

                  <div className="bg-[#FBF7EE] rounded-xl p-3 text-sm space-y-1">
                    <p className="font-semibold text-[#1F2421]">
                      {order.items.map((i) => `${i.name} (${i.quantity}x)`).join(', ')}
                    </p>
                    <p className="text-base font-extrabold text-[#145A41]">
                      Total: {formatRupiah(order.total)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {order.status === 'baru' ? (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'diantar')}
                        className="group rounded-full bg-[#FDF3DC] text-[#8A5A12] font-bold text-sm py-3 px-3 flex items-center justify-center gap-1.5 hover:bg-[#FAEBCA] active:scale-95 transition-all"
                      >
                        <Bike className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        Antar Sekarang
                      </button>
                    ) : (
                      <div className="rounded-full bg-[#E6F4EC] text-[#145A41] font-bold text-sm py-3 px-3 flex items-center justify-center gap-1.5">
                        <Bike className="w-4 h-4" />
                        Di Jalan
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'selesai')}
                      className="rounded-full bg-[#145A41] text-white font-bold text-sm py-3 px-3 flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Selesai
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Pengaturan Toko langsung dari Halaman Utama Pemilik */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setShowSettings(false)}
        >
          <form
            onSubmit={handleSaveSettings}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[88dvh] overflow-y-auto bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#145A41]">Toko Yuli</p>
                <h2 className="text-xl font-extrabold text-[#1F2421]">
                  Pengaturan Toko
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup pengaturan"
                onClick={() => setShowSettings(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-xs">
              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Nama Toko
                </label>
                <input
                  type="text"
                  required
                  value={storeNameInput}
                  onChange={(e) => setStoreNameInput(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  No. HP / WhatsApp Toko
                </label>
                <input
                  type="text"
                  required
                  value={storePhoneInput}
                  onChange={(e) => setStorePhoneInput(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Jam Buka
                  </label>
                  <input
                    type="time"
                    value={jamBukaInput}
                    onChange={(e) => setJamBukaInput(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Jam Tutup
                  </label>
                  <input
                    type="time"
                    value={jamTutupInput}
                    onChange={(e) => setJamTutupInput(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Minimal Pesan Antar (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={minOrderInput}
                  onChange={(e) => setMinOrderInput(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-2.5 text-sm font-extrabold text-[#145A41] focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Ubah PIN Pemilik (4 Angka, Opsional)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Kosongkan jika tidak ingin mengubah PIN"
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>
            </div>

            {settingsError && (
              <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
                {settingsError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-3.5 px-5 shadow-md hover:opacity-95 active:scale-95 transition-all"
            >
              Simpan Pengaturan Toko
            </button>

            <button
              type="button"
              onClick={() => {
                setShowSettings(false);
                logoutOwner();
                navigate('/');
              }}
              className="w-full rounded-full bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] font-bold text-sm py-3 px-5 flex items-center justify-center gap-2 hover:bg-[#FEE4E2] active:scale-95 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Keluar / Ganti Peran
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
