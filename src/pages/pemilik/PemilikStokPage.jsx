import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, History, Package, PackagePlus, Pencil, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ProductThumbnail from '../../components/ProductThumbnail';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

function getExpStatus(tglExp) {
  if (!tglExp) return { status: 'safe', diffDays: 999 };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(tglExp);
  exp.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'expired', diffDays };
  if (diffDays <= 30) return { status: 'soon', diffDays };
  return { status: 'safe', diffDays };
}

export default function PemilikStokPage() {
  const {
    products,
    updateProductStock,
    updateProductPrice,
    riwayatHarga,
    addProduct,
    lowStockCount,
    barangMasuk,
    addBarangMasuk,
  } = useStore();

  const [activeTab, setActiveTab] = useState('stok');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMasukModal, setShowMasukModal] = useState(false);
  const [toast, setToast] = useState('');

  // Form Produk Baru
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Sembako');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  // Form Barang Masuk + EXP
  const [masukProductId, setMasukProductId] = useState(products[0]?.id || '');
  const [masukQty, setMasukQty] = useState('10');
  const [masukExp, setMasukExp] = useState('2027-01-10');
  const [masukError, setMasukError] = useState('');

  // Modal Update Harga
  const [editingPriceProduct, setEditingPriceProduct] = useState(null);
  const [newPriceInput, setNewPriceInput] = useState('');
  const [priceNoteInput, setPriceNoteInput] = useState('');
  const [priceError, setPriceError] = useState('');

  const expAlerts = useMemo(() => {
    return barangMasuk
      .map((bm) => ({ ...bm, ...getExpStatus(bm.tglExp) }))
      .filter((bm) => bm.status === 'expired' || bm.status === 'soon')
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [barangMasuk]);

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    addProduct({ name, category, price, stock: stock || 0 });
    setName('');
    setPrice('');
    setStock('');
    setShowAddModal(false);
    setToast('Produk baru berhasil ditambahkan!');
  };

  const handleAddBarangMasuk = async (e) => {
    e.preventDefault();
    setMasukError('');
    try {
      await addBarangMasuk({
        id_produk: masukProductId || products[0]?.id,
        jumlah: masukQty,
        tgl_exp: masukExp,
      });
      setShowMasukModal(false);
      setToast('Barang masuk & tanggal EXP berhasil dicatat!');
    } catch (err) {
      setMasukError(err?.message || 'Gagal mencatat barang masuk.');
    }
  };

  const handleOpenEditPrice = (product) => {
    setEditingPriceProduct(product);
    setNewPriceInput(String(product.price));
    setPriceNoteInput('');
    setPriceError('');
  };

  const handleSavePrice = async (e) => {
    e.preventDefault();
    if (!editingPriceProduct) return;
    setPriceError('');
    try {
      await updateProductPrice(editingPriceProduct.id, newPriceInput, priceNoteInput);
      setToast(
        `Harga "${editingPriceProduct.name}" diperbarui menjadi ${formatRupiah(newPriceInput)}!`
      );
      setEditingPriceProduct(null);
    } catch (err) {
      setPriceError(err?.message || 'Gagal memperbarui harga produk.');
    }
  };

  const selectedProductHistory = useMemo(() => {
    if (!editingPriceProduct) return [];
    return riwayatHarga.filter(
      (r) =>
        String(r.productId) === String(editingPriceProduct.id) ||
        String(r.productId) === String(editingPriceProduct.dbId)
    );
  }, [editingPriceProduct, riwayatHarga]);

  return (
    <div className="px-5 pt-6 pb-8 space-y-4">
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
          <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
            Stok & EXP
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMasukProductId(products[0]?.id || '');
              setShowMasukModal(true);
            }}
            className="rounded-full bg-[#E6F4EC] text-[#145A41] text-xs font-bold px-3.5 py-2.5 flex items-center gap-1"
          >
            <PackagePlus className="w-4 h-4" />
            Barang Masuk
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="rounded-full bg-[#145A41] text-white text-xs font-bold px-3.5 py-2.5 flex items-center gap-1"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Produk
          </button>
        </div>
      </header>

      {/* 3 Mini-Card Summary Strip dengan Watermark Icon */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="relative overflow-hidden bg-white border border-[#E8E0D1] rounded-2xl p-3 shadow-sm">
          <Package className="pointer-events-none absolute -right-2 -bottom-2 w-10 h-10 text-[#145A41] opacity-10" />
          <p className="text-[11px] font-bold text-[#5C6460]">Total Produk</p>
          <p className="text-xl font-extrabold text-[#1F2421] mt-0.5">{products.length}</p>
        </div>
        <div className="relative overflow-hidden bg-[#FDF3DC] border border-[#F5C451]/60 rounded-2xl p-3 shadow-sm">
          <AlertTriangle className="pointer-events-none absolute -right-2 -bottom-2 w-10 h-10 text-[#8A5A12] opacity-15" />
          <p className="text-[11px] font-bold text-[#8A5A12]">Menipis</p>
          <p className="text-xl font-extrabold text-[#B97222] mt-0.5">{lowStockCount}</p>
        </div>
        <div className="relative overflow-hidden bg-[#FEF3F2] border border-[#FECDCA] rounded-2xl p-3 shadow-sm">
          <CalendarClock className="pointer-events-none absolute -right-2 -bottom-2 w-10 h-10 text-[#B42318] opacity-10" />
          <p className="text-[11px] font-bold text-[#B42318]">Segera EXP</p>
          <p className="text-xl font-extrabold text-[#B42318] mt-0.5">{expAlerts.length}</p>
        </div>
      </div>

      {/* Tab Switcher: Semua Stok | Mendekati EXP */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-[#EFE7D8] shadow-inner">
        <button
          type="button"
          onClick={() => setActiveTab('stok')}
          className={`py-2.5 rounded-full text-sm font-bold transition-colors ${
            activeTab === 'stok' ? 'bg-[#145A41] text-white' : 'text-[#5C6460]'
          }`}
        >
          Semua Stok ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exp')}
          className={`py-2.5 rounded-full text-sm font-bold transition-colors ${
            activeTab === 'exp' ? 'bg-[#145A41] text-white' : 'text-[#5C6460]'
          }`}
        >
          Mendekati EXP ({expAlerts.length})
        </button>
      </div>

      {toast && (
        <div className="bg-[#E6F4EC] border border-[#CFE6D8] text-[#145A41] rounded-2xl p-3.5 flex items-center gap-2 text-sm font-bold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {activeTab === 'stok' ? (
        <>
          {lowStockCount > 0 && (
            <div className="bg-[#FDF3DC] border border-[#F5C451]/70 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white text-[#B97222] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#8A5A12]">
                  {lowStockCount} barang stok menipis (≤ 5)
                </p>
                <p className="text-xs text-[#8A5A12]/90">
                  Segera tambah stok menggunakan tombol + atau &ldquo;Barang Masuk&rdquo;.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {products.map((product) => {
              const isLow = product.stock <= 5;
              const stockPct = Math.min(100, Math.max(8, Math.round((product.stock / 20) * 100)));
              return (
                <article
                  key={product.id}
                  className={`bg-white border border-[#E8E0D1] border-l-4 ${
                    isLow ? 'border-l-[#B42318]' : 'border-l-[#145A41]'
                  } rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md transition-all`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-[#E8E0D1]/80 bg-[#F3ECE0]">
                        <ProductThumbnail
                          name={product.name}
                          category={product.category}
                          isOutOfStock={product.stock <= 0}
                          iconSize="w-6 h-6"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                            isLow
                              ? 'bg-[#FEF3F2] text-[#B42318] border border-[#FECDCA]'
                              : 'bg-[#E6F4EC] text-[#145A41]'
                          }`}
                        >
                          {isLow && (
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B42318] opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B42318]" />
                            </span>
                          )}
                          {isLow ? 'Stok Menipis' : 'Stok Aman'}
                        </span>
                        <h2 className="text-base font-extrabold text-[#1F2421] truncate">
                          {product.name}
                        </h2>
                        <p className="text-xs text-[#5C6460]">
                          {product.category} •{' '}
                          <strong className="text-[#145A41]">{formatRupiah(product.price)}</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEditPrice(product)}
                      className="shrink-0 rounded-full bg-[#FBF7EE] border border-[#E8E0D1] text-xs font-bold text-[#145A41] px-3 py-1.5 flex items-center gap-1 hover:bg-[#E6F4EC] active:scale-95 transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Harga
                    </button>
                  </div>

                  {/* Progress bar visual lebih tebal & halus */}
                  <div className="w-full h-2 rounded-full bg-[#F3ECE0] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isLow
                          ? 'bg-gradient-to-r from-[#B42318] to-[#F97316]'
                          : 'bg-gradient-to-r from-[#145A41] to-[#238864]'
                      }`}
                      style={{ width: `${stockPct}%` }}
                    />
                  </div>

                  <div className="pt-2.5 border-t border-[#F3ECE0] flex items-center justify-between">
                    <span className="text-sm font-bold text-[#5C6460]">
                      Jumlah stok ({product.unit})
                    </span>
                    <QuantityStepper
                      value={product.stock}
                      itemName={product.name}
                      onDecrement={() => updateProductStock(product.id, -1)}
                      onIncrement={() => updateProductStock(product.id, 1)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <section className="space-y-3">
          {expAlerts.length === 0 ? (
            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#E6F4EC] text-[#145A41] flex items-center justify-center mx-auto">
                <CalendarClock className="w-6 h-6" />
              </div>
              <p className="text-base font-extrabold text-[#1F2421]">
                Belum ada batch yang Expired atau mendekati EXP (≤ 30 hari)
              </p>
              <p className="text-sm text-[#5C6460]">
                Catat tanggal EXP setiap kali kulakan lewat tombol &ldquo;Barang Masuk&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMasukProductId(products[0]?.id || '');
                  setShowMasukModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#145A41] text-white text-sm font-bold px-5 py-2.5"
              >
                <PackagePlus className="w-4 h-4" />
                Catat Barang Masuk & EXP
              </button>
            </div>
          ) : (
            expAlerts.map((item) => {
              const isExpired = item.status === 'expired';
              return (
                <article
                  key={item.id}
                  className={`bg-white border border-[#E8E0D1] border-l-4 ${
                    isExpired ? 'border-l-[#B42318]' : 'border-l-[#F5C451]'
                  } rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm animate-sheet-up`}
                >
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        isExpired
                          ? 'bg-[#FEF3F2] text-[#B42318] border border-[#FECDCA]'
                          : 'bg-[#FDF3DC] text-[#8A5A12]'
                      }`}
                    >
                      <span className="relative flex h-2 w-2">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            isExpired ? 'bg-[#B42318]' : 'bg-[#B97222]'
                          }`}
                        />
                        <span
                          className={`relative inline-flex rounded-full h-2 w-2 ${
                            isExpired ? 'bg-[#B42318]' : 'bg-[#B97222]'
                          }`}
                        />
                      </span>
                      {isExpired
                        ? 'Expired'
                        : item.diffDays === 0
                          ? 'Segera Exp • Hari ini'
                          : `Segera Exp • ${item.diffDays} hari lagi`}
                    </span>
                    <h2 className="text-base font-extrabold text-[#1F2421]">
                      {item.productName}
                    </h2>
                    <p className="text-xs text-[#5C6460]">
                      Batch masuk: {item.qty} {item.unit} • Tgl EXP: <strong>{item.tglExp}</strong>
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Modal Tambah Produk Baru */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#1F2421]">
                Tambah Produk Baru
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Telur Ayam 1kg"
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  >
                    <option value="Sembako">Sembako</option>
                    <option value="Kopi">Kopi</option>
                    <option value="Snack">Snack</option>
                    <option value="Rokok">Rokok</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="28000"
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Stok Awal
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="10"
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 hover:opacity-95"
            >
              Simpan Produk Baru
            </button>
          </form>
        </div>
      )}

      {/* Modal Barang Masuk + Tanggal EXP */}
      {showMasukModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setShowMasukModal(false)}
        >
          <form
            onSubmit={handleAddBarangMasuk}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#1F2421]">
                Catat Barang Masuk & EXP
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setShowMasukModal(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Pilih Produk
                </label>
                <select
                  value={masukProductId}
                  onChange={(e) => setMasukProductId(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stok: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Jumlah Masuk
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={masukQty}
                    onChange={(e) => setMasukQty(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F2421] mb-1">
                    Tanggal EXP
                  </label>
                  <input
                    type="date"
                    required
                    value={masukExp}
                    onChange={(e) => setMasukExp(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3 py-3 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                  />
                </div>
              </div>
            </div>

            {masukError && (
              <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
                {masukError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 hover:opacity-95"
            >
              Simpan Barang Masuk
            </button>
          </form>
        </div>
      )}

      {/* Modal Update Harga & Riwayat Perubahan Harga */}
      {editingPriceProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setEditingPriceProduct(null)}
        >
          <form
            onSubmit={handleSavePrice}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[85dvh] overflow-y-auto bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#5C6460]">Update Harga Produk</p>
                <h2 className="text-xl font-extrabold text-[#1F2421]">
                  {editingPriceProduct.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup modal update harga"
                onClick={() => setEditingPriceProduct(null)}
                className="w-9 h-9 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-sm bg-[#FBF7EE] rounded-xl px-3.5 py-2.5">
                <span className="font-semibold text-[#5C6460]">Preview Harga</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#8A8478] line-through">
                    {formatRupiah(editingPriceProduct.price)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#145A41]" />
                  <span className="font-extrabold text-[#145A41]">
                    {formatRupiah(newPriceInput || editingPriceProduct.price)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Harga Baru (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="100"
                  value={newPriceInput}
                  onChange={(e) => setNewPriceInput(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-base font-extrabold text-[#145A41] focus:outline-none focus:border-[#145A41]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2421] mb-1">
                  Catatan Perubahan (Opsional)
                </label>
                <input
                  type="text"
                  value={priceNoteInput}
                  onChange={(e) => setPriceNoteInput(e.target.value)}
                  placeholder="Contoh: Harga kulakan naik"
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#145A41]"
                />
              </div>
            </div>

            {selectedProductHistory.length > 0 && (
              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1F2421]">
                  <History className="w-4 h-4 text-[#145A41]" />
                  <span>Riwayat Perubahan Harga</span>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {selectedProductHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-[#F3ECE0] last:border-b-0"
                    >
                      <span className="text-[#5C6460]">
                        {item.tanggal
                          ? new Date(item.tanggal).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Baru saja'}
                      </span>
                      <span className="font-bold text-[#1F2421]">
                        {formatRupiah(item.hargaLama)} →{' '}
                        <strong className="text-[#145A41]">
                          {formatRupiah(item.hargaBaru)}
                        </strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {priceError && (
              <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
                {priceError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 hover:opacity-95"
            >
              Simpan Harga Baru
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
