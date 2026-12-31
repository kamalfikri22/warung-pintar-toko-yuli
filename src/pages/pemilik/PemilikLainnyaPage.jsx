import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return 'PL';
}

export default function PemilikLainnyaPage() {
  const navigate = useNavigate();
  const {
    kasbonList,
    totalKasbon,
    payKasbon,
    promos,
    products,
    createPromoBundle,
    updatePromoBundle,
    deletePromoBundle,
    storeInfo,
    logoutOwner,
  } = useStore();

  const [activeTab, setActiveTab] = useState('kasbon');
  const [payingCustomer, setPayingCustomer] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [toast, setToast] = useState('');

  // Bundling modal states
  const [showCreateBundle, setShowCreateBundle] = useState(false);
  const [bundleName, setBundleName] = useState('');
  const [bundleDesc, setBundleDesc] = useState('');
  const [bundlePrice, setBundlePrice] = useState('');
  const [bundleItems, setBundleItems] = useState({});
  const [editingBundle, setEditingBundle] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [bundleError, setBundleError] = useState('');

  // Real-time auto-calculation for bundling modal
  const normalTotal = useMemo(() => {
    return products.reduce((sum, p) => {
      const qty = bundleItems[p.id] || 0;
      return sum + p.price * qty;
    }, 0);
  }, [products, bundleItems]);

  const selectedProductCount = useMemo(
    () => Object.values(bundleItems).reduce((s, q) => s + q, 0),
    [bundleItems]
  );

  const numericBundlePrice = Number(bundlePrice) || 0;
  const bundleSavings = normalTotal - numericBundlePrice;
  const bundleDiscountPct =
    normalTotal > 0 && bundleSavings > 0
      ? Math.round((bundleSavings / normalTotal) * 100)
      : 0;
  const isOverpriced =
    normalTotal > 0 && numericBundlePrice > 0 && numericBundlePrice > normalTotal;

  const applyPresetPrice = (targetPrice) => {
    if (normalTotal <= 0) return;
    const rounded = Math.max(500, Math.round(targetPrice / 100) * 100);
    setBundlePrice(String(rounded));
  };

  const handleOpenPay = (kasbon) => {
    setPayingCustomer(kasbon);
    setPayAmount(String(kasbon.amount));
  };

  const handleConfirmPay = (e) => {
    e.preventDefault();
    if (!payingCustomer) return;
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;

    payKasbon(payingCustomer.id, amt);
    setToast(
      `Pembayaran ${payingCustomer.customerName} sebesar ${formatRupiah(amt)} dicatat!`
    );
    setPayingCustomer(null);
  };

  const buildWaLink = (kasbon) => {
    const digits = String(kasbon.phone || '').replace(/\D/g, '');
    const waPhone = digits.startsWith('62')
      ? digits
      : digits.startsWith('0')
        ? `62${digits.slice(1)}`
        : digits
          ? `62${digits}`
          : '';
    const text = `Halo ${kasbon.customerName}, ini Toko Yuli. Mengingatkan dengan sopan untuk catatan kasbon belanja sebesar ${formatRupiah(
      kasbon.amount
    )}. Bisa dibayar saat mampir ke warung ya, terima kasih.`;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
  };

  const updateBundleProductQty = (idProduk, delta) => {
    setBundleItems((prev) => {
      const next = (prev[idProduk] || 0) + delta;
      if (next <= 0) {
        const { [idProduk]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [idProduk]: next };
    });
  };

  const handleCreateBundle = async (e) => {
    e.preventDefault();
    setBundleError('');
    const selectedItems = Object.entries(bundleItems)
      .filter(([, qty]) => qty > 0)
      .map(([id_produk, jumlah]) => ({ id_produk: Number(id_produk), jumlah }));

    const autoDesc =
      bundleDesc.trim() ||
      (bundleSavings > 0
        ? `Lebih hemat ${formatRupiah(bundleSavings)} hari ini di Toko Yuli.`
        : 'Paket hemat Toko Yuli.');

    try {
      await createPromoBundle({
        nama: bundleName,
        deskripsi: autoDesc,
        harga_paket: bundlePrice,
        items: selectedItems,
      });
      setBundleName('');
      setBundleDesc('');
      setBundlePrice('');
      setBundleItems({});
      setShowCreateBundle(false);
      setToast('Paket bundling baru berhasil disimpan!');
    } catch (err) {
      setBundleError(err?.message || 'Gagal menyimpan paket bundling.');
    }
  };

  const handleToggleStatus = async (promo) => {
    const nextStatus = promo.status === 'nonaktif' ? 'aktif' : 'nonaktif';
    try {
      await updatePromoBundle(promo.dbId ?? promo.id, { status: nextStatus });
      setToast(`Paket "${promo.name}" sekarang ${nextStatus}.`);
    } catch (err) {
      setToast(err?.message || 'Gagal mengubah status bundling.');
    }
  };

  const handleSaveEditPrice = async (e) => {
    e.preventDefault();
    if (!editingBundle) return;
    try {
      await updatePromoBundle(editingBundle.dbId ?? editingBundle.id, {
        harga_paket: Number(editPrice) || editingBundle.price,
      });
      setToast(`Harga "${editingBundle.name}" diperbarui.`);
      setEditingBundle(null);
    } catch (err) {
      setToast(err?.message || 'Gagal mengubah harga bundling.');
    }
  };

  const handleDeleteBundle = async (promo) => {
    try {
      await deletePromoBundle(promo.dbId ?? promo.id);
      setToast(`Paket "${promo.name}" dihapus.`);
    } catch (err) {
      setToast(err?.message || 'Gagal menghapus bundling.');
    }
  };

  return (
    <div className="px-5 pt-6 pb-8 space-y-5 animate-fade-in">
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#5C6460]">{storeInfo.name}</p>
        <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
          {activeTab === 'kasbon' ? 'Buku Catatan Kasbon' : 'Kelola Paket Bundling'}
        </h1>
      </header>

      {/* Switcher Tab: Buku Kasbon | Paket Bundling */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-[#EFE7D8] shadow-inner">
        <button
          type="button"
          onClick={() => setActiveTab('kasbon')}
          className={`py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 ${
            activeTab === 'kasbon'
              ? 'bg-[#145A41] text-white shadow-sm'
              : 'text-[#5C6460] hover:text-[#1F2421]'
          }`}
        >
          Buku Kasbon
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bundling')}
          className={`py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 ${
            activeTab === 'bundling'
              ? 'bg-[#145A41] text-white shadow-sm'
              : 'text-[#5C6460] hover:text-[#1F2421]'
          }`}
        >
          Paket Bundling ({promos.length})
        </button>
      </div>

      {toast && (
        <div className="bg-[#E6F4EC] border border-[#CFE6D8] text-[#145A41] rounded-2xl p-3.5 flex items-center gap-2 text-sm font-bold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {activeTab === 'kasbon' ? (
        <>
          {/* Ringkasan Total Kasbon dengan Blur Blob & Watermark Icon */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#FDF3DC] via-[#FCECC8] to-[#F9E2B3] border border-[#F5C451]/70 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="pointer-events-none absolute -right-6 -top-8 w-28 h-28 rounded-full bg-white/35 blur-sm" />
            <BookOpen className="pointer-events-none absolute -right-2 -bottom-2 w-20 h-20 text-[#8A5A12] opacity-10" />
            <div className="relative">
              <p className="text-xs font-extrabold text-[#8A5A12]">
                Total Kasbon Belum Lunas
              </p>
              <p className="text-2xl font-extrabold text-[#1F2421] mt-0.5">
                {formatRupiah(totalKasbon)}
              </p>
              <p className="text-xs font-semibold text-[#8A5A12] mt-0.5">
                Dari {kasbonList.length} tetangga langganan
              </p>
            </div>
            <div className="relative w-12 h-12 rounded-2xl bg-white text-[#8A5A12] flex items-center justify-center shrink-0 shadow-xs">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>

          {kasbonList.length === 0 ? (
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-1 shadow-sm">
              <p className="text-base font-extrabold text-[#145A41]">
                Semua kasbon sudah lunas!
              </p>
              <p className="text-sm text-[#5C6460]">
                Tidak ada catatan utang pelanggan saat ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {kasbonList.map((kasbon) => {
                const initials = getInitials(kasbon.customerName);
                return (
                <article
                  key={kasbon.id}
                  className="bg-white border border-[#E8E0D1] border-l-4 border-l-amber-400 rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#FDF3DC] border border-[#F5C451]/50 text-[#8A5A12] font-extrabold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-extrabold text-[#1F2421]">
                            {kasbon.customerName}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FDF3DC] text-[#8A5A12] text-[11px] font-bold">
                            {kasbon.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C6460] mt-0.5">{kasbon.address}</p>
                        {kasbon.lastNote && (
                          <p className="text-xs text-[#5C6460] mt-1">
                            Catatan: {kasbon.lastNote}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-lg font-extrabold text-[#B97222] shrink-0">
                      {formatRupiah(kasbon.amount)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenPay(kasbon)}
                      className="rounded-full bg-[#145A41] text-white font-bold text-sm whitespace-nowrap py-3 px-3 flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Catat Lunas
                    </button>

                    <a
                      href={buildWaLink(kasbon)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-sm whitespace-nowrap py-3 px-3 flex items-center justify-center gap-1.5 hover:bg-emerald-100 active:scale-95 transition-all"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      Ingatkan via WA
                    </a>
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <section className="space-y-4">
          <div className="bg-gradient-to-br from-[#FDF3DC] via-[#FCECC8] to-[#F9E2B3] border border-[#F5C451]/70 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
            <div>
              <p className="text-sm font-extrabold text-[#8A5A12]">
                Jual dulu sebelum EXP
              </p>
              <p className="text-xs text-[#8A5A12]/90 mt-0.5">
                Gabungkan barang stok banyak atau hampir EXP jadi paket hemat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateBundle(true)}
              className="shrink-0 rounded-full bg-[#145A41] text-white text-xs font-bold px-4 py-2.5 flex items-center gap-1 shadow-sm active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              Buat Bundling
            </button>
          </div>

          {promos.length === 0 ? (
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-2 shadow-sm">
              <p className="text-base font-extrabold text-[#1F2421]">
                Belum ada paket bundling
              </p>
              <p className="text-sm text-[#5C6460]">
                Tekan tombol &ldquo;Buat Bundling&rdquo; untuk membuat promo baru.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {promos.map((promo) => {
                const isActive = promo.status !== 'nonaktif';
                return (
                  <article
                    key={promo.id}
                    className="relative overflow-hidden bg-white border-2 border-dashed border-[#F5C451]/70 rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold transition-colors ${
                              isActive
                                ? 'bg-[#E6F4EC] text-[#145A41]'
                                : 'bg-[#F3ECE0] text-[#5C6460]'
                            }`}
                          >
                            {isActive ? '● Aktif' : 'Nonaktif'}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDF3DC] text-xs font-bold text-[#8A5A12]">
                            <Tag className="w-3 h-3" />
                            Voucher Promo
                          </span>
                        </div>
                        <h2 className="text-lg font-extrabold text-[#1F2421]">
                          {promo.name}
                        </h2>
                        <p className="text-xs text-[#5C6460]">{promo.description}</p>
                        {promo.items?.length > 0 && (
                          <p className="text-xs font-semibold text-[#1F2421] pt-1">
                            Isi: {promo.items.map((i) => `${i.name} (${i.qty})`).join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {promo.originalPrice > promo.price && (
                          <p className="text-xs text-[#8A8478] line-through">
                            {formatRupiah(promo.originalPrice)}
                          </p>
                        )}
                        <p className="text-lg font-extrabold text-[#145A41]">
                          {formatRupiah(promo.price)}
                        </p>
                        {promo.savings > 0 && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[11px] font-extrabold text-[#8A5A12]">
                            Hemat {formatRupiah(promo.savings)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F3ECE0]">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(promo)}
                        className="rounded-full bg-[#FBF7EE] border border-[#E8E0D1] text-xs font-bold text-[#1F2421] py-2.5 px-2 active:scale-95 transition-all"
                      >
                        {isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBundle(promo);
                          setEditPrice(String(promo.price));
                        }}
                        className="rounded-full bg-[#E6F4EC] text-xs font-bold text-[#145A41] py-2.5 px-2 flex items-center justify-center gap-1 active:scale-95 transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit Harga
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBundle(promo)}
                        className="rounded-full bg-[#FEF3F2] text-xs font-bold text-[#B42318] py-2.5 px-2 flex items-center justify-center gap-1 active:scale-95 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tombol Keluar / Ganti Peran */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => {
            logoutOwner();
            navigate('/');
          }}
          className="w-full rounded-full bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] font-bold text-base py-3.5 px-5 flex items-center justify-center gap-2 shadow-xs hover:bg-[#FEE4E2] active:scale-95 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Keluar / Ganti Peran
        </button>
      </div>

      {/* Modal Catat Bayar */}
      {payingCustomer && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setPayingCustomer(null)}
        >
          <form
            onSubmit={handleConfirmPay}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#5C6460]">Catat Pembayaran</p>
                <h3 className="text-xl font-extrabold text-[#1F2421]">
                  {payingCustomer.customerName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal bayar"
                onClick={() => setPayingCustomer(null)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-xs">
              <p className="text-sm text-[#5C6460]">
                Sisa kasbon:{' '}
                <strong className="text-[#1F2421]">
                  {formatRupiah(payingCustomer.amount)}
                </strong>
              </p>
              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Nominal Dibayar (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  max={payingCustomer.amount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-4 py-3 text-base font-extrabold text-[#1F2421] focus:outline-none focus:border-[#145A41]"
                />
              </div>
              <button
                type="button"
                onClick={() => setPayAmount(String(payingCustomer.amount))}
                className="text-xs font-bold text-[#145A41] hover:underline"
              >
                Isi nominal lunas ({formatRupiah(payingCustomer.amount)})
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 shadow-md hover:opacity-95 active:scale-95 transition-all"
            >
              Simpan Pembayaran
            </button>
          </form>
        </div>
      )}

      {/* Modal Buat Bundling Baru dengan Hitung Otomatis */}
      {showCreateBundle && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setShowCreateBundle(false)}
        >
          <form
            onSubmit={handleCreateBundle}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[88dvh] overflow-y-auto bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#145A41]">Promo Paket Hemat</p>
                <h3 className="text-xl font-extrabold text-[#1F2421]">
                  Buat Paket Bundling
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateBundle(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pilih Produk + Highlight jika qty > 0 */}
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#1F2421]">
                  1. Pilih Produk & Jumlah
                </p>
                <span className="text-xs font-bold text-[#145A41]">
                  {selectedProductCount} item dipilih
                </span>
              </div>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {products.map((p) => {
                  const qty = bundleItems[p.id] || 0;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between text-sm p-2.5 rounded-xl border transition-colors ${
                        qty > 0
                          ? 'bg-[#E6F4EC]/70 border-[#145A41]/40'
                          : 'bg-[#FBF7EE]/60 border-transparent'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-[#1F2421] truncate">{p.name}</p>
                        <p className="text-xs text-[#5C6460]">
                          {formatRupiah(p.price)}
                          {qty > 0 && (
                            <span className="ml-1.5 font-bold text-[#145A41]">
                              • Subtotal {formatRupiah(p.price * qty)}
                            </span>
                          )}
                        </p>
                      </div>
                      <QuantityStepper
                        value={qty}
                        itemName={p.name}
                        onDecrement={() => updateBundleProductQty(p.id, -1)}
                        onIncrement={() => updateBundleProductQty(p.id, 1)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Kotak Ringkasan Harga Otomatis */}
            <div className="bg-gradient-to-br from-[#E6F4EC] to-[#F4FAF6] border border-[#CFE6D8] rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#145A41]">
                  Total Harga Normal
                </span>
                <span className="text-lg font-extrabold text-[#1F2421]">
                  {formatRupiah(normalTotal)}
                </span>
              </div>

              {/* Tombol Preset Diskon */}
              {normalTotal > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#5C6460]">
                    Preset Harga Promo Cepat:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetPrice(normalTotal * 0.95)}
                      className="rounded-xl bg-white border border-[#CFE6D8] py-2 px-2 text-xs font-extrabold text-[#145A41] hover:bg-[#145A41] hover:text-white active:scale-95 transition-all"
                    >
                      Diskon 5%
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetPrice(normalTotal * 0.9)}
                      className="rounded-xl bg-white border border-[#CFE6D8] py-2 px-2 text-xs font-extrabold text-[#145A41] hover:bg-[#145A41] hover:text-white active:scale-95 transition-all"
                    >
                      Diskon 10%
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetPrice(normalTotal - 2000)}
                      className="rounded-xl bg-[#FDF3DC] border border-[#F5C451]/60 py-2 px-2 text-xs font-extrabold text-[#8A5A12] hover:bg-[#F5C451]/30 active:scale-95 transition-all"
                    >
                      Hemat Rp 2rb
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#145A41] mb-1">
                  2. Harga Paket Promo (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="500"
                  value={bundlePrice}
                  onChange={(e) => setBundlePrice(e.target.value)}
                  placeholder="Contoh: 10000"
                  className="w-full rounded-xl bg-white border border-[#CFE6D8] px-3.5 py-3 text-base font-extrabold text-[#145A41] focus:outline-none focus:border-[#145A41]"
                />
              </div>

              {/* Badge Penghematan / Peringatan */}
              {normalTotal > 0 && numericBundlePrice > 0 && (
                isOverpriced ? (
                  <div className="flex items-center gap-2 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] px-3 py-2 text-xs font-bold text-[#B42318]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      Harga promo lebih mahal {formatRupiah(numericBundlePrice - normalTotal)} dari harga normal!
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl bg-white border border-[#CFE6D8] px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#145A41]">
                      <Sparkles className="w-4 h-4 text-[#F5C451]" />
                      Hemat {formatRupiah(bundleSavings)} ({bundleDiscountPct}%)
                    </span>
                    <span className="text-[11px] font-bold text-[#8A5A12] bg-[#FDF3DC] px-2 py-0.5 rounded-full">
                      Menarik!
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Nama & Deskripsi */}
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-xs">
              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  3. Nama Paket
                </label>
                <input
                  type="text"
                  required
                  value={bundleName}
                  onChange={(e) => setBundleName(e.target.value)}
                  placeholder="Contoh: Paket Sarapan Hemat"
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#1F2421]">
                    Deskripsi Singkat
                  </label>
                  {bundleSavings > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setBundleDesc(`Lebih hemat ${formatRupiah(bundleSavings)} hari ini`)
                      }
                      className="text-[11px] font-bold text-[#145A41] hover:underline"
                    >
                      Gunakan: &ldquo;Lebih hemat {formatRupiah(bundleSavings)} hari ini&rdquo;
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={bundleDesc}
                  onChange={(e) => setBundleDesc(e.target.value)}
                  placeholder={
                    bundleSavings > 0
                      ? `Lebih hemat ${formatRupiah(bundleSavings)} hari ini`
                      : 'Contoh: Cocok untuk teman santai sore'
                  }
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>
            </div>

            {bundleError && (
              <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
                {bundleError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 shadow-md hover:opacity-95 active:scale-95 transition-all"
            >
              Simpan Paket Bundling
            </button>
          </form>
        </div>
      )}

      {/* Modal Edit Harga Bundling */}
      {editingBundle && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setEditingBundle(null)}
        >
          <form
            onSubmit={handleSaveEditPrice}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#1F2421]">
                Ubah Harga: {editingBundle.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBundle(null)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 shadow-xs">
              <label className="block text-xs font-bold text-[#1F2421] mb-1">
                Harga Paket Baru (Rp)
              </label>
              <input
                type="number"
                required
                min="500"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-4 py-3 text-base font-extrabold focus:outline-none focus:border-[#145A41]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 shadow-md active:scale-95 transition-all"
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
