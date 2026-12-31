import { Link } from 'react-router-dom';
import PlaceholderPage from '../../components/PlaceholderPage';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

export function PemilikLoginPage() {
  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Login"
      title="Masuk Pemilik Toko"
      description="Halaman masuk pemilik menggunakan Nomor HP dan PIN 6 digit. Implementasi lengkap dilanjutkan pada Tahap 2."
      backTo="/"
    >
      <Link
        to="/pemilik/beranda"
        className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#145A41] text-white font-bold text-base py-3.5 px-5 hover:opacity-95 transition-opacity"
      >
        Masuk ke Beranda Pemilik →
      </Link>
    </PlaceholderPage>
  );
}

export function PemilikBerandaPage() {
  const { products, kasbonList } = useStore();
  const totalKasbon = kasbonList.reduce((sum, k) => sum + k.amount, 0);
  const lowStockCount = products.filter((p) => p.stock <= 4).length;

  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Beranda"
      title="Beranda Pemilik"
      description="Ringkasan penjualan hari ini, pintasan Catat Penjualan & Catat Kasbon, serta peringatan stok menipis."
      backTo="/"
    >
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-[#E6F4EC] text-[#145A41]">
          <p className="text-xs font-bold">Stok Menipis</p>
          <p className="text-xl font-extrabold mt-0.5">{lowStockCount} barang</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FDF3DC] text-[#8A5A12]">
          <p className="text-xs font-bold">Total Kasbon</p>
          <p className="text-xl font-extrabold mt-0.5">{formatRupiah(totalKasbon)}</p>
        </div>
      </div>
    </PlaceholderPage>
  );
}

export function PemilikKasirPage() {
  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Kasir"
      title="Kasir Cepat"
      description="Pilih barang cepat, metode bayar Tunai atau Kasbon pelanggan, dan simpan transaksi untuk mengurangi stok otomatis."
      backTo="/pemilik/beranda"
    />
  );
}

export function PemilikStokPage() {
  const { products } = useStore();

  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Stok"
      title="Stok Barang"
      description="Pantau stok menipis, barang hampir EXP, input + Barang Masuk, serta atur daftar harga jual."
      backTo="/pemilik/beranda"
    >
      <ul className="divide-y divide-[#E8E0D1] pt-1">
        {products.map((p) => (
          <li key={p.id} className="py-2 flex items-center justify-between text-sm">
            <span className="font-bold text-[#1F2421]">{p.name}</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                p.stock <= 4
                  ? 'bg-[#FDF3DC] text-[#8A5A12]'
                  : 'bg-[#E6F4EC] text-[#145A41]'
              }`}
            >
              Stok {p.stock} {p.unit}
            </span>
          </li>
        ))}
      </ul>
    </PlaceholderPage>
  );
}

export function PemilikLaporanPage() {
  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Laporan"
      title="Laporan Penjualan"
      description="Grafik jam ramai & jam sepi warung serta daftar produk terlaris harian, mingguan, dan bulanan."
      backTo="/pemilik/beranda"
    />
  );
}

export function PemilikLainnyaPage() {
  const { kasbonList } = useStore();

  return (
    <PlaceholderPage
      roleLabel="Pemilik Toko • Lainnya"
      title="Menu Lainnya"
      description="Akses cepat ke Catatan Kasbon (dengan pengingat WhatsApp), Pesanan Antar, Promo Paket Hemat, dan Pengaturan Toko."
      backTo="/pemilik/beranda"
    >
      <div className="pt-2 border-t border-[#E8E0D1] space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-[#5C6460]">
          Contoh Catatan Kasbon ({kasbonList.length} pelanggan)
        </p>
        {kasbonList.map((k) => (
          <div
            key={k.id}
            className="flex items-center justify-between text-sm py-1.5 border-b border-[#F3ECE0] last:border-b-0"
          >
            <div>
              <p className="font-bold text-[#1F2421]">{k.customerName}</p>
              <p className="text-xs text-[#5C6460]">{k.badge}</p>
            </div>
            <span className="font-bold text-[#8A5A12]">{formatRupiah(k.amount)}</span>
          </div>
        ))}
      </div>
    </PlaceholderPage>
  );
}
