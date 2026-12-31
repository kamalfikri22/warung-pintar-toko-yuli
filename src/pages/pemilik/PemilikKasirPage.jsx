import { ArrowRight, Banknote, BookOpen, CheckCircle2, Search, ShoppingBag, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ProductThumbnail from '../../components/ProductThumbnail';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

const CATEGORIES = ['Semua', 'Sembako', 'Kopi', 'Snack', 'Rokok'];

export default function PemilikKasirPage() {
  const { products, kasbonList, completePosTransaction } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [posCart, setPosCart] = useState({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashGiven, setCashGiven] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState(
    kasbonList[0]?.customerName || ''
  );
  const [newCustomerName, setNewCustomerName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  const posItems = useMemo(
    () =>
      products
        .filter((p) => (posCart[p.id] || 0) > 0)
        .map((p) => ({
          ...p,
          quantity: posCart[p.id],
          subtotal: p.price * posCart[p.id],
        })),
    [products, posCart]
  );

  const posCount = posItems.reduce((sum, i) => sum + i.quantity, 0);
  const posTotal = posItems.reduce((sum, i) => sum + i.subtotal, 0);
  const changeAmount = Math.max(0, cashGiven - posTotal);

  const updatePosQty = (productId, delta) => {
    setSuccessMsg('');
    setPosCart((prev) => {
      const next = (prev[productId] || 0) + delta;
      if (next <= 0) {
        const { [productId]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: next };
    });
  };

  const openPayment = () => {
    setCashGiven(posTotal);
    setPaymentMethod('Tunai');
    setShowPaymentModal(true);
  };

  const handleSaveTransaction = () => {
    const customerName =
      paymentMethod === 'Kasbon'
        ? newCustomerName.trim() || selectedCustomer || 'Pelanggan Baru'
        : 'Pembeli Langsung';

    completePosTransaction({
      items: posItems,
      total: posTotal,
      paymentMethod,
      customerName,
    });

    setPosCart({});
    setNewCustomerName('');
    setShowPaymentModal(false);
    setSuccessMsg(
      `Transaksi ${paymentMethod} sebesar ${formatRupiah(posTotal)} tersimpan & stok diperbarui!`
    );
  };

  return (
    <div className="px-5 pt-6 pb-32 space-y-4 animate-fade-in">
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
          <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
            Kasir Cepat
          </h1>
        </div>
        {posCount > 0 && (
          <button
            type="button"
            onClick={() => setPosCart({})}
            className="px-3.5 py-2 rounded-full bg-[#F3ECE0] text-xs font-bold text-[#1F2421] hover:bg-[#EAE0CE] active:scale-95 transition-all"
          >
            Ulang ({posCount})
          </button>
        )}
      </header>

      {successMsg && (
        <div className="bg-[#E6F4EC] border border-[#CFE6D8] text-[#145A41] rounded-2xl p-3.5 flex items-center gap-2.5 text-sm font-bold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Sticky Search Bar + Filter Kategori */}
      <div className="sticky top-0 z-20 -mx-5 px-5 py-2.5 bg-[#FBF7EE]/95 backdrop-blur-sm space-y-2.5">
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6460] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari barang, misalnya Indomie..."
            className="w-full rounded-full bg-white border border-[#E8E0D1] shadow-sm pl-11 pr-4 py-3.5 text-base font-medium text-[#1F2421] placeholder:text-[#9A948A] focus:outline-none focus:border-[#145A41]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-[#145A41] to-[#1D7756] text-white shadow-sm'
                    : 'bg-white border border-[#E8E0D1] text-[#1F2421] hover:bg-[#F3ECE0]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Produk dengan Stepper */}
      <div className="space-y-2.5">
        {filteredProducts.map((product) => {
          const qty = posCart[product.id] || 0;
          return (
            <div
              key={product.id}
              className={`relative bg-white rounded-2xl p-4 border flex items-center justify-between gap-3 transition-all ${
                qty > 0
                  ? 'border-[#145A41] bg-[#F5FBF7] shadow-md'
                  : 'border-[#E8E0D1] shadow-sm hover:shadow-md'
              }`}
            >
              {qty > 0 && (
                <span className="absolute -top-2 right-3 px-2.5 py-0.5 rounded-full bg-[#145A41] text-white text-[11px] font-extrabold shadow-xs">
                  {qty}x
                </span>
              )}

              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-[#E8E0D1]/60">
                  <ProductThumbnail
                    name={product.name}
                    category={product.category}
                    isOutOfStock={product.stock <= 0}
                    iconSize="w-5 h-5"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#1F2421] truncate">
                    {product.name}
                  </p>
                  <p className="text-sm font-extrabold text-[#145A41]">
                    {formatRupiah(product.price)}
                  </p>
                  <p className="text-xs text-[#5C6460]">
                    Sisa stok: {product.stock} {product.unit}
                  </p>
                </div>
              </div>

              <QuantityStepper
                value={qty}
                itemName={product.name}
                onDecrement={() => updatePosQty(product.id, -1)}
                onIncrement={() => updatePosQty(product.id, 1)}
              />
            </div>
          );
        })}
      </div>

      {/* Floating Checkout Bar (hanya muncul saat ada barang di keranjang) */}
      {posCount > 0 && (
        <div className="fixed bottom-[78px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 z-30 animate-sheet-up">
          <div className="bg-gradient-to-r from-[#145A41] to-[#1D7756] rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-[#F5C451]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white/80">
                  {posCount} barang dipilih
                </p>
                <p className="text-xl font-extrabold text-white leading-tight">
                  {formatRupiah(posTotal)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openPayment}
              className="shrink-0 rounded-full bg-white text-[#145A41] px-5 py-3 text-sm font-extrabold flex items-center gap-1.5 shadow-sm hover:bg-[#FBF7EE] active:scale-95 transition-all"
            >
              Bayar
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal / Sheet Pembayaran */}
      {showPaymentModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setShowPaymentModal(false)}
        >
          <div
            className="w-full max-w-[430px] bg-[#FBF7EE] rounded-t-3xl p-5 space-y-4 border-t border-[#E8E0D1] shadow-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#5C6460]">Total Belanja</p>
                <h2 className="text-2xl font-extrabold text-[#145A41]">
                  {formatRupiah(posTotal)}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup pembayaran"
                onClick={() => setShowPaymentModal(false)}
                className="w-10 h-10 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center active:scale-95 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pilihan Tunai vs Kasbon */}
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'Tunai', label: 'Tunai', icon: Banknote },
                { id: 'Kasbon', label: 'Kasbon', icon: BookOpen },
              ].map(({ id, label, icon: Icon }) => {
                const active = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`py-3.5 px-4 rounded-2xl border font-extrabold text-base flex items-center justify-center gap-2 active:scale-95 transition-all ${
                      active
                        ? 'bg-[#E6F4EC] border-[#145A41] text-[#145A41] shadow-xs'
                        : 'bg-white border-[#E8E0D1] text-[#1F2421]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'Tunai' ? (
              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-xs">
                <p className="text-sm font-bold text-[#1F2421]">
                  Pilih Nominal Uang Diterima
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Uang Pas', value: posTotal },
                    { label: 'Rp 20.000', value: 20000 },
                    { label: 'Rp 50.000', value: 50000 },
                    { label: 'Rp 100.000', value: 100000 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setCashGiven(opt.value)}
                      className={`py-2.5 px-3 rounded-xl border text-sm font-bold active:scale-95 transition-all ${
                        cashGiven === opt.value
                          ? 'bg-[#145A41] border-[#145A41] text-white'
                          : 'bg-[#FBF7EE] border-[#E8E0D1] text-[#1F2421]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#F3ECE0] flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#5C6460]">
                    Kembalian
                  </span>
                  <span className="text-xl font-extrabold text-[#145A41]">
                    {formatRupiah(changeAmount)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-xs">
                <p className="text-sm font-bold text-[#1F2421]">
                  Pilih Nama Pelanggan Kasbon
                </p>
                <div className="flex flex-wrap gap-2">
                  {kasbonList.map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(k.customerName);
                        setNewCustomerName('');
                      }}
                      className={`px-3.5 py-2 rounded-full text-sm font-bold border active:scale-95 transition-all ${
                        selectedCustomer === k.customerName && !newCustomerName
                          ? 'bg-[#145A41] border-[#145A41] text-white'
                          : 'bg-[#FBF7EE] border-[#E8E0D1] text-[#1F2421]'
                      }`}
                    >
                      {k.customerName}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  placeholder="Atau ketik nama pelanggan baru..."
                  className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-3.5 py-3 text-sm font-semibold text-[#1F2421] focus:outline-none focus:border-[#145A41]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveTransaction}
              className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 shadow-md hover:opacity-95 active:scale-95 transition-all"
            >
              Simpan Transaksi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
