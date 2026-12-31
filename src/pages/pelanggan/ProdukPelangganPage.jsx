import { ArrowRight, Bike, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductThumbnail from '../../components/ProductThumbnail';
import QuantityStepper from '../../components/QuantityStepper';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

const CATEGORIES = ['Semua', 'Sembako', 'Kopi', 'Snack', 'Rokok'];

export default function ProdukPelangganPage() {
  const navigate = useNavigate();
  const {
    products,
    cart,
    addToCart,
    decrementCart,
    cartTotalCount,
    cartTotalPrice,
    remainingForDelivery,
    isDeliveryEligible,
    minOrderDelivery,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="px-5 pt-6 pb-36 space-y-4 animate-fade-in">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#5C6460]">
          Toko Yuli • Antar ke Rumah
        </p>
        <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
          Daftar Produk
        </h1>
      </header>

      {/* Sticky Search Bar + Filter Kategori Pill */}
      <div className="sticky top-0 z-20 -mx-5 px-5 py-2.5 bg-[#FBF7EE]/95 backdrop-blur-sm space-y-2.5">
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6460] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari minyak, gula, kopi..."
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

      {/* Grid Produk 2 Kolom */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 text-center space-y-2 shadow-sm">
          <p className="text-base font-bold text-[#1F2421]">
            Produk tidak ditemukan
          </p>
          <p className="text-sm text-[#5C6460]">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredProducts.map((product) => {
            const qty = cart[product.id] || 0;
            const isOutOfStock = product.stock <= 0;
            const isLowStock = product.stock > 0 && product.stock <= 5;

            return (
              <article
                key={product.id}
                className={`group relative bg-white rounded-2xl overflow-hidden flex flex-col justify-between transition-all ${
                  qty > 0
                    ? 'border-2 border-[#145A41] bg-[#F5FBF7] shadow-md'
                    : 'border border-slate-100 shadow-sm hover:shadow-md'
                }`}
              >
                {qty > 0 && (
                  <span className="absolute top-2 right-2 z-10 px-2.5 py-0.5 rounded-full bg-[#145A41] text-white text-[11px] font-extrabold shadow-sm">
                    {qty}x
                  </span>
                )}

                <div>
                  {/* Image Container */}
                  <div className="relative h-28 w-full overflow-hidden rounded-t-xl bg-[#F3ECE0]">
                    <ProductThumbnail
                      name={product.name}
                      category={product.category}
                      isOutOfStock={isOutOfStock}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Subtle Gradient Overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                    {/* Badge Harga Baru */}
                    {product.isNewPrice && !isOutOfStock && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FDF3DC]/95 text-[#8A5A12] text-[10px] font-extrabold shadow-2xs">
                        <Sparkles className="w-2.5 h-2.5" />
                        Baru
                      </span>
                    )}

                    {/* Badge Stok di atas gambar */}
                    <span
                      className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold backdrop-blur-xs shadow-2xs ${
                        isOutOfStock
                          ? 'bg-[#B42318]/90 text-white'
                          : isLowStock
                            ? 'bg-[#FEF3F2]/95 text-[#B42318]'
                            : 'bg-white/90 text-[#145A41]'
                      }`}
                    >
                      {isOutOfStock ? 'Stok Habis' : `Sisa ${product.stock}`}
                    </span>
                  </div>

                  {/* Detail Produk */}
                  <div className="p-3 pb-2 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C6460]">
                      {product.category}
                    </p>
                    <h2 className="text-sm font-extrabold text-[#1F2421] leading-snug line-clamp-2 min-h-[38px]">
                      {product.name}
                    </h2>
                    <p className="text-base font-extrabold text-[#145A41]">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                </div>

                {/* Quantity Stepper Horizontal menyatu di bawah */}
                <div className="px-3 pb-3 pt-2 border-t border-[#F3ECE0] flex justify-center">
                  <QuantityStepper
                    value={qty}
                    itemName={product.name}
                    onDecrement={() => decrementCart(product.id)}
                    onIncrement={() => {
                      if (!isOutOfStock) addToCart(product.id);
                    }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Checkout Bar */}
      {cartTotalCount > 0 && (
        <div className="fixed bottom-[78px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 z-30 animate-sheet-up">
          <div className="bg-gradient-to-r from-[#145A41] to-[#1D7756] rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-[#F5C451]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white/85 truncate">
                  {cartTotalCount} barang • Min. {formatRupiah(minOrderDelivery)}
                </p>
                <p className="text-lg font-extrabold text-white leading-tight">
                  {formatRupiah(cartTotalPrice)}
                </p>
                {!isDeliveryEligible && (
                  <p className="text-[10px] font-bold text-[#FDE8C8] leading-snug mt-0.5">
                    Tambah {formatRupiah(remainingForDelivery)} lagi agar bisa diantar
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!isDeliveryEligible}
              onClick={() => navigate('/pelanggan/keranjang')}
              className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                isDeliveryEligible
                  ? 'bg-white text-[#145A41] shadow-sm hover:bg-[#FBF7EE] active:scale-95'
                  : 'bg-white/20 text-white/60 cursor-not-allowed'
              }`}
            >
              <Bike className="w-4 h-4" />
              Pesan Antar
              {isDeliveryEligible && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
