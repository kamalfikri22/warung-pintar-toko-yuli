import { Link } from 'react-router-dom';
import PlaceholderPage from '../../components/PlaceholderPage';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

export function PelangganMasukPage() {
  return (
    <PlaceholderPage
      roleLabel="Pelanggan • Masuk"
      title="Masuk Pelanggan"
      description="Halaman masuk pelanggan cukup dengan Nama, Nomor HP, dan Alamat singkat (tanpa kode OTP). Implementasi form lengkap dilanjutkan pada Tahap 2."
      backTo="/"
    >
      <Link
        to="/pelanggan/beranda"
        className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#145A41] text-white font-bold text-base py-3.5 px-5 hover:opacity-95 transition-opacity"
      >
        Lanjut ke Beranda Pelanggan →
      </Link>
    </PlaceholderPage>
  );
}

export function PelangganBerandaPage() {
  const { products } = useStore();

  return (
    <PlaceholderPage
      roleLabel="Pelanggan • Beranda"
      title="Beranda Pelanggan"
      description="Menampilkan pengingat belanja rutin, promo hari ini, dan info harga terbaru dari Toko Yuli."
      backTo="/"
    >
      <div className="pt-2 border-t border-[#E8E0D1] text-sm text-[#5C6460]">
        Katalog sinkron: <strong className="text-[#1F2421]">{products.length} produk</strong> siap dipesan.
      </div>
    </PlaceholderPage>
  );
}

export function PelangganProdukPage() {
  const { products, cartTotalCount, cartTotalPrice } = useStore();

  return (
    <PlaceholderPage
      roleLabel="Pelanggan • Produk"
      title="Daftar Produk"
      description="Halaman pencarian, filter kategori (Semua, Sembako, Kopi, Snack), dan pemesanan dengan quantity stepper."
      backTo="/pelanggan/beranda"
    >
      <ul className="divide-y divide-[#E8E0D1] pt-1">
        {products.map((p) => (
          <li key={p.id} className="py-2.5 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold text-[#1F2421]">{p.name}</p>
              <p className="text-xs text-[#5C6460]">
                {p.category} • Stok {p.stock}
              </p>
            </div>
            <span className="font-bold text-[#145A41]">{formatRupiah(p.price)}</span>
          </li>
        ))}
      </ul>
      <div className="pt-2 border-t border-[#E8E0D1] text-xs text-[#5C6460]">
        Keranjang saat ini: {cartTotalCount} barang ({formatRupiah(cartTotalPrice)})
      </div>
    </PlaceholderPage>
  );
}

export function PelangganPesananPage() {
  const { cartTotalCount, cartTotalPrice, remainingForDelivery, isDeliveryEligible } =
    useStore();

  return (
    <PlaceholderPage
      roleLabel="Pelanggan • Pesanan"
      title="Keranjang & Pesanan"
      description="Menampilkan keranjang pesan antar (minimal Rp 30.000), pilihan bayar Tunai/Kasbon, serta status pesanan aktif."
      backTo="/pelanggan/produk"
    >
      <div className="p-3.5 rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] text-sm space-y-1">
        <p className="font-bold text-[#1F2421]">
          Ringkasan: {cartTotalCount} barang • {formatRupiah(cartTotalPrice)}
        </p>
        <p className="text-xs text-[#5C6460]">
          {isDeliveryEligible
            ? 'Minimal pesan antar Rp 30.000 terpenuhi.'
            : `Tambah ${formatRupiah(remainingForDelivery)} lagi untuk pesan antar.`}
        </p>
      </div>
    </PlaceholderPage>
  );
}

export function PelangganNotifikasiPage() {
  return (
    <PlaceholderPage
      roleLabel="Pelanggan • Notifikasi"
      title="Kabar & Notifikasi"
      description="Menampilkan info perubahan harga terbaru, pengingat belanja rutin, dan promo Toko Yuli."
      backTo="/pelanggan/beranda"
    />
  );
}
