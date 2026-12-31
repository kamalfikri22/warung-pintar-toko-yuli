export const MIN_ORDER_DELIVERY = 30000;

export const INITIAL_PRODUCTS = [
  {
    id: 'minyak-1l',
    name: 'Minyak Goreng 1L',
    price: 18000,
    category: 'Sembako',
    stock: 2,
    unit: 'botol',
    expDate: '2027-08-15',
    isNewPrice: true,
  },
  {
    id: 'surya-12',
    name: 'Rokok Surya 12',
    price: 28000,
    category: 'Rokok',
    stock: 10,
    unit: 'bungkus',
    expDate: '2027-10-01',
    isNewPrice: true,
  },
  {
    id: 'gula-1kg',
    name: 'Gula Pasir 1kg',
    price: 16000,
    category: 'Sembako',
    stock: 2,
    unit: 'kg',
    expDate: '2027-05-20',
    isNewPrice: false,
  },
  {
    id: 'indomie-goreng',
    name: 'Indomie Goreng',
    price: 3000,
    category: 'Sembako',
    stock: 4,
    unit: 'bungkus',
    expDate: '2027-03-10',
    isNewPrice: false,
  },
  {
    id: 'kopi-kapal-api',
    name: 'Kopi Kapal Api',
    price: 2000,
    category: 'Kopi',
    stock: 15,
    unit: 'sachet',
    expDate: '2027-01-03',
    isNewPrice: false,
  },
  {
    id: 'keripik-singkong',
    name: 'Keripik Singkong',
    price: 5000,
    category: 'Snack',
    stock: 8,
    unit: 'bungkus',
    expDate: '2026-12-29',
    isNewPrice: false,
  },
];

export const PROMO_BUNDLES = [
  {
    id: 'promo-kopi-keripik',
    name: 'Paket Kopi Sachet + Keripik',
    description: 'Cocok untuk teman santai sore, lebih hemat daripada beli satuan.',
    price: 5000,
    originalPrice: 7000,
    savings: 2000,
    category: 'Promo',
    unit: 'paket',
    isPromo: true,
    items: [
      { name: 'Kopi Kapal Api', qty: '1 bungkus sachet', price: 2000 },
      { name: 'Keripik Singkong', qty: '1 bungkus renyah', price: 5000 },
    ],
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-241101',
    createdAt: 'Kemarin, 16.30 WIB',
    customerName: 'Bu Sari',
    address: 'Gang Melati No. 5, dekat pos ronda',
    paymentMethod: 'Tunai saat diantar',
    status: 'selesai',
    total: 43000,
    items: [
      { id: 'minyak-1l', name: 'Minyak Goreng 1L', quantity: 1, price: 18000, subtotal: 18000 },
      { id: 'gula-1kg', name: 'Gula Pasir 1kg', quantity: 1, price: 16000, subtotal: 16000 },
      { id: 'indomie-goreng', name: 'Indomie Goreng', quantity: 3, price: 3000, subtotal: 9000 },
    ],
  },
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'TRX-001',
    time: '08.15 WIB',
    customerName: 'Pembeli Langsung',
    paymentMethod: 'Tunai',
    total: 62000,
    items: [
      { id: 'surya-12', name: 'Rokok Surya 12', quantity: 2, subtotal: 56000 },
      { id: 'indomie-goreng', name: 'Indomie Goreng', quantity: 2, subtotal: 6000 },
    ],
  },
  {
    id: 'TRX-002',
    time: '09.40 WIB',
    customerName: 'Ibu Rina',
    paymentMethod: 'Tunai',
    total: 38000,
    items: [
      { id: 'minyak-1l', name: 'Minyak Goreng 1L', quantity: 1, subtotal: 18000 },
      { id: 'gula-1kg', name: 'Gula Pasir 1kg', quantity: 1, subtotal: 16000 },
      { id: 'kopi-kapal-api', name: 'Kopi Kapal Api', quantity: 2, subtotal: 4000 },
    ],
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'price',
    title: 'Harga rokok berubah',
    message: 'Rokok Surya 12 kini Rp 28.000 per bungkus di Toko Yuli.',
    time: 'Baru saja',
  },
  {
    id: 'notif-2',
    type: 'routine',
    title: 'Waktunya Belanja Rutin',
    message: 'Minyak goreng 1L dan gula pasir 1kg biasanya habis minggu ini.',
    time: 'Pagi ini, 08.00 WIB',
  },
  {
    id: 'notif-3',
    type: 'promo',
    title: 'Promo Paket Kopi + Keripik',
    message: 'Hanya Rp 5.000, hemat Rp 2.000 hari ini di Toko Yuli.',
    time: 'Kemarin',
  },
];

export const INITIAL_KASBON = [
  {
    id: 'kasbon-1',
    customerName: 'Bu Sari',
    address: 'RT 03, pagar hijau',
    phone: '6281398765432',
    amount: 65000,
    lastNote: 'Minyak goreng 1L, gula pasir 1kg, kopi sachet',
    daysAgo: 1,
    badge: 'Baru 1 hari',
  },
  {
    id: 'kasbon-2',
    customerName: 'Pak Andi',
    address: 'Gang Mawar No. 4',
    phone: '6281223344556',
    amount: 50000,
    lastNote: 'Rokok Surya 12, kopi kapal api',
    daysAgo: 5,
    badge: '5 hari lalu',
  },
  {
    id: 'kasbon-3',
    customerName: 'Bu Wati',
    address: 'Dekat pos ronda RT 02',
    phone: '6281566778899',
    amount: 30000,
    lastNote: 'Gula pasir 1kg, Indomie 4 bungkus',
    daysAgo: 12,
    badge: '12 hari lalu',
  },
];

export const STORE_INFO = {
  name: 'Toko Yuli',
  tagline: 'Warung Pintar',
  openHours: '21.00 WIB',
  openRange: '06.00 – 21.00 WIB',
  phone: '6281234567890',
  minDeliveryOrder: MIN_ORDER_DELIVERY,
};

export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

export function isNearExpiration(expDateStr, referenceDate = new Date('2026-12-22')) {
  if (!expDateStr) return false;
  const exp = new Date(expDateStr);
  const diffDays = (exp.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 14;
}
