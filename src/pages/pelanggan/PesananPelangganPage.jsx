import { Bike, CheckCircle2, Home, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

const STATUS_STEPS = [
  {
    key: 'baru',
    title: '1. Diterima',
    desc: 'Toko Yuli sudah menyiapkan belanjaan',
    icon: CheckCircle2,
  },
  {
    key: 'diantar',
    title: '2. Diantar',
    desc: 'Sedang di jalan menuju alamat Anda',
    icon: Bike,
  },
  {
    key: 'selesai',
    title: '3. Selesai',
    desc: 'Belanjaan sudah sampai di rumah',
    icon: Home,
  },
];

function getStepIndex(status) {
  if (status === 'selesai') return 2;
  if (status === 'diantar') return 1;
  return 0;
}

export default function PesananPelangganPage() {
  const { orders, cartTotalCount, cartTotalPrice } = useStore();

  const activeOrder = orders.find((o) => o.status !== 'selesai') || orders[0];
  const activeStep = activeOrder ? getStepIndex(activeOrder.status) : 0;

  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
        <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
          Status & Riwayat Pesanan
        </h1>
      </header>

      {/* Banner keranjang jika masih ada barang belum dicheckout */}
      {cartTotalCount > 0 && (
        <Link
          to="/pelanggan/keranjang"
          className="flex items-center justify-between gap-3 bg-[#FDF3DC] border border-[#F5C451]/70 rounded-2xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white text-[#8A5A12] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#1F2421]">
                Ada {cartTotalCount} barang di keranjang
              </p>
              <p className="text-xs font-semibold text-[#8A5A12]">
                Total {formatRupiah(cartTotalPrice)} • Ketuk untuk lanjut pesan
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-[#145A41] shrink-0">
            Buka →
          </span>
        </Link>
      )}

      {/* Tracker Status Pesanan Aktif */}
      {activeOrder && (
        <section className="bg-[#E6F4EC] border border-[#CFE6D8] rounded-2xl p-4 space-y-3">
          <div className="space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#145A41]">
                Status Pesanan Anda
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#145A41] text-xs font-extrabold">
                {activeOrder.id}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#145A41]/90">
              {activeOrder.items.map((i) => `${i.name} (${i.quantity}x)`).join(', ')} •{' '}
              {formatRupiah(activeOrder.total)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 space-y-4 border border-[#D3EADC]">
            {STATUS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx <= activeStep;
              const isCurrent = idx === activeStep;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-[#145A41] text-white'
                        : isDone
                          ? 'bg-[#E6F4EC] text-[#145A41]'
                          : 'bg-[#F3ECE0] text-[#8A8478]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="pt-0.5">
                    <p
                      className={`text-sm font-extrabold ${
                        isDone ? 'text-[#145A41]' : 'text-[#5C6460]'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-[#5C6460] mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Riwayat Belanja */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-[#1F2421]">Riwayat Belanja</h2>

        {orders.length === 0 ? (
          <div className="bg-white border border-[#E8E0D1] rounded-2xl p-6 text-center space-y-2">
            <p className="text-base font-bold text-[#1F2421]">Belum ada pesanan</p>
            <Link
              to="/pelanggan/produk"
              className="inline-block text-sm font-bold text-[#145A41] hover:underline"
            >
              Mulai belanja sekarang →
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#5C6460]">
                    {order.id} • {order.createdAt}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      order.status === 'selesai'
                        ? 'bg-[#E6F4EC] text-[#145A41]'
                        : 'bg-[#FDF3DC] text-[#8A5A12]'
                    }`}
                  >
                    {order.status === 'selesai' ? 'Selesai' : 'Diproses'}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1F2421]">
                  {order.items.map((i) => `${i.name} (${i.quantity}x)`).join(', ')}
                </p>
                <div className="flex items-center justify-between text-xs text-[#5C6460] pt-1 border-t border-[#F3ECE0]">
                  <span>{order.paymentMethod}</span>
                  <span className="text-sm font-extrabold text-[#145A41]">
                    {formatRupiah(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
