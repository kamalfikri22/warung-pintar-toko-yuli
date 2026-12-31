import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_KASBON,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
  MIN_ORDER_DELIVERY,
  PROMO_BUNDLES,
  STORE_INFO,
} from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const CUSTOMER_STORAGE_KEY = 'toko_yuli_customer';
const ORDERS_STORAGE_KEY = 'toko_yuli_orders';
const STORE_OPEN_STORAGE_KEY = 'toko_yuli_store_open';
const PRODUCTS_STORAGE_KEY = 'toko_yuli_products';
const KASBON_STORAGE_KEY = 'toko_yuli_kasbon';
const TRANSACTIONS_STORAGE_KEY = 'toko_yuli_transactions';
const PROMOS_STORAGE_KEY = 'toko_yuli_promos';
const BARANG_MASUK_STORAGE_KEY = 'toko_yuli_barang_masuk';
const RIWAYAT_HARGA_STORAGE_KEY = 'toko_yuli_riwayat_harga';

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizePhoneForWa(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

function formatTimeWib(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) return 'Baru saja';
  return `${String(date.getHours()).padStart(2, '0')}.${String(
    date.getMinutes()
  ).padStart(2, '0')} WIB`;
}

function mapDbProduct(row) {
  return {
    id: row.id_produk,
    dbId: row.id_produk,
    name: row.nama ?? row.nama_produk ?? 'Produk',
    price: Number(row.harga_jual ?? 0),
    category: row.kategori ?? 'Sembako',
    stock: Number(row.stok ?? 0),
    unit: row.satuan ?? 'pcs',
    expDate: row.tanggal_exp ?? '2027-12-31',
    isNewPrice: false,
  };
}

function mapDbOrder(row, detailRows = [], pelangganMap = new Map(), produkMap = new Map()) {
  const orderId = row.id_pesanan;
  const cust = pelangganMap.get(row.id_pelanggan);
  const items = detailRows
    .filter((d) => d.id_pesanan === orderId)
    .map((d) => {
      const pid = d.id_produk;
      const prod = produkMap.get(pid);
      const qty = Number(d.jumlah ?? 1);
      const price = Number(d.harga_satuan ?? prod?.price ?? 0);
      return {
        id: pid,
        name: prod?.name ?? 'Produk',
        quantity: qty,
        price,
        subtotal: Number(d.subtotal ?? qty * price),
      };
    });

  return {
    id: String(orderId),
    dbId: orderId,
    customerId: row.id_pelanggan ?? null,
    createdAt: row.waktu_pesan ? formatTimeWib(row.waktu_pesan) : 'Baru saja',
    customerName: cust?.nama ?? 'Pelanggan Toko Yuli',
    customerPhone: normalizePhoneForWa(cust?.no_hp ?? ''),
    address: row.alamat_antar ?? cust?.alamat ?? 'Sekitar Toko Yuli',
    paymentMethod: row.metode_bayar ?? 'Tunai saat diantar',
    status: String(row.status ?? 'baru').toLowerCase(),
    total: Number(row.total ?? row.total_harga ?? 0),
    items,
  };
}

function mapDbKasbon(row, pelangganMap = new Map()) {
  const cust = pelangganMap.get(row.id_pelanggan);
  return {
    id: String(row.id_kasbon),
    dbId: row.id_kasbon,
    customerId: row.id_pelanggan,
    customerName: cust?.nama ?? 'Pelanggan',
    address: cust?.alamat ?? 'Pelanggan Toko Yuli',
    phone: normalizePhoneForWa(cust?.no_hp ?? STORE_INFO.phone),
    amount: Number(row.nominal ?? 0),
    lastNote: row.catatan ?? '',
    daysAgo: 0,
    badge: row.tanggal ? formatTimeWib(row.tanggal) : 'Belum Lunas',
  };
}

function mapDbTransaction(row, detailRows = [], produkMap = new Map()) {
  const trxId = row.id_transaksi;
  const items = detailRows
    .filter((d) => d.id_transaksi === trxId)
    .map((d) => {
      const pid = d.id_produk;
      const prod = produkMap.get(pid);
      const qty = Number(d.jumlah ?? 1);
      const price = Number(d.harga_satuan ?? prod?.price ?? 0);
      return {
        id: pid,
        name: prod?.name ?? 'Produk',
        quantity: qty,
        subtotal: Number(d.subtotal ?? qty * price),
      };
    });

  return {
    id: String(trxId),
    dbId: trxId,
    time: row.waktu ? formatTimeWib(row.waktu) : 'Baru saja',
    rawTime: row.waktu || null,
    customerName: 'Pembeli Toko Yuli',
    paymentMethod: row.metode_bayar ?? 'Tunai',
    total: Number(row.total ?? row.total_harga ?? 0),
    items,
  };
}

function mapDbPromo(row, detailRows = [], produkMap = new Map()) {
  const promoId = row.id_promo;
  const items = detailRows
    .filter((d) => d.id_promo === promoId)
    .map((d) => {
      const prod = produkMap.get(d.id_produk);
      const qty = Number(d.jumlah ?? 1);
      const unitPrice = Number(prod?.price ?? 0);
      return {
        id_produk: d.id_produk,
        name: prod?.name ?? `Produk #${d.id_produk}`,
        qty: `${qty} ${prod?.unit ?? 'pcs'}`,
        quantity: qty,
        price: unitPrice * qty,
      };
    });

  const hargaPaket = Number(row.harga_paket ?? 0);
  const sumItemsPrice = items.reduce((s, i) => s + i.price, 0);
  const originalPrice = sumItemsPrice > hargaPaket ? sumItemsPrice : hargaPaket + 2000;

  return {
    id: String(promoId),
    dbId: promoId,
    name: row.nama ?? 'Paket Bundling',
    description: row.deskripsi ?? 'Paket hemat Toko Yuli.',
    price: hargaPaket,
    originalPrice,
    savings: Math.max(0, originalPrice - hargaPaket),
    status: String(row.status ?? 'aktif').toLowerCase(),
    category: 'Promo',
    unit: 'paket',
    isPromo: true,
    items,
  };
}

function mapDbBarangMasuk(row, produkMap = new Map()) {
  const prod = produkMap.get(row.id_produk);
  return {
    id: String(row.id_masuk),
    dbId: row.id_masuk,
    productId: row.id_produk,
    productName: prod?.name ?? `Produk #${row.id_produk}`,
    category: prod?.category ?? 'Sembako',
    unit: prod?.unit ?? 'pcs',
    qty: Number(row.jumlah ?? 0),
    tglMasuk: row.tgl_masuk ?? '',
    tglExp: row.tgl_exp ?? '',
  };
}

function mapDbRiwayatHarga(row, produkMap = new Map()) {
  const prod = produkMap.get(row.id_produk);
  return {
    id: String(row.id_riwayat),
    dbId: row.id_riwayat,
    productId: row.id_produk,
    productName: prod?.name ?? `Produk #${row.id_produk}`,
    hargaLama: Number(row.harga_lama ?? 0),
    hargaBaru: Number(row.harga_baru ?? 0),
    tanggal: row.tanggal ?? '',
  };
}

const StoreContext = createContext(null);

/**
 * Provides shared product catalog, promo bundles, cart, customer profile,
 * orders, POS transactions, store open/close status, and kasbon records.
 * Syncs with Supabase (including Realtime) and falls back gracefully to localStorage.
 */
export function StoreProvider({ children }) {
  const [isStoreOpen, setIsStoreOpen] = useState(() =>
    readStoredJson(STORE_OPEN_STORAGE_KEY, true)
  );
  const [storeSettingId, setStoreSettingId] = useState(null);
  const [storeInfo, setStoreInfo] = useState(() => ({
    ...STORE_INFO,
    jamBuka: '07:00',
    jamTutup: '21:00',
    pinHash: '1234',
  }));
  const [ownerAuthenticated, setOwnerAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('toko_yuli_owner_auth') === '1';
    } catch {
      return false;
    }
  });
  const [products, setProducts] = useState(() =>
    readStoredJson(PRODUCTS_STORAGE_KEY, INITIAL_PRODUCTS)
  );
  const [promos, setPromos] = useState(() =>
    readStoredJson(PROMOS_STORAGE_KEY, PROMO_BUNDLES)
  );
  const [barangMasuk, setBarangMasuk] = useState(() =>
    readStoredJson(BARANG_MASUK_STORAGE_KEY, [])
  );
  const [riwayatHarga, setRiwayatHarga] = useState(() =>
    readStoredJson(RIWAYAT_HARGA_STORAGE_KEY, [])
  );
  const [cart, setCart] = useState({});
  const [kasbonList, setKasbonList] = useState(() =>
    readStoredJson(KASBON_STORAGE_KEY, INITIAL_KASBON)
  );
  const [transactions, setTransactions] = useState(() =>
    readStoredJson(TRANSACTIONS_STORAGE_KEY, INITIAL_TRANSACTIONS)
  );
  const [notifications] = useState(INITIAL_NOTIFICATIONS);

  const [customer, setCustomer] = useState(() =>
    readStoredJson(CUSTOMER_STORAGE_KEY, {
      id: null,
      name: '',
      phone: '',
      address: '',
    })
  );

  const [orders, setOrders] = useState(() =>
    readStoredJson(ORDERS_STORAGE_KEY, INITIAL_ORDERS)
  );

  const [supabaseStatus, setSupabaseStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'unconfigured'
  );
  const [supabaseError, setSupabaseError] = useState(null);

  // Persist local cache whenever state changes
  useEffect(() => {
    writeStoredJson(STORE_OPEN_STORAGE_KEY, isStoreOpen);
  }, [isStoreOpen]);

  useEffect(() => {
    writeStoredJson(PRODUCTS_STORAGE_KEY, products);
  }, [products]);

  useEffect(() => {
    writeStoredJson(KASBON_STORAGE_KEY, kasbonList);
  }, [kasbonList]);

  useEffect(() => {
    writeStoredJson(TRANSACTIONS_STORAGE_KEY, transactions);
  }, [transactions]);

  useEffect(() => {
    writeStoredJson(ORDERS_STORAGE_KEY, orders);
  }, [orders]);

  // Cross-tab fallback sync via window 'storage' event
  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.newValue === null) return;
      try {
        const parsed = JSON.parse(event.newValue);
        if (event.key === STORE_OPEN_STORAGE_KEY) setIsStoreOpen(Boolean(parsed));
        if (event.key === ORDERS_STORAGE_KEY) setOrders(parsed);
        if (event.key === PRODUCTS_STORAGE_KEY) setProducts(parsed);
        if (event.key === KASBON_STORAGE_KEY) setKasbonList(parsed);
        if (event.key === TRANSACTIONS_STORAGE_KEY) setTransactions(parsed);
        if (event.key === CUSTOMER_STORAGE_KEY) setCustomer(parsed);
      } catch {
        // Ignore malformed storage payload
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Fetch latest data from all Supabase tables
  const refreshFromSupabase = useCallback(async () => {
    if (!supabase) return;

    try {
      const [
        pengaturanRes,
        produkRes,
        pelangganRes,
        pesananRes,
        detailPesananRes,
        transaksiRes,
        detailTransaksiRes,
        kasbonRes,
        promoRes,
        detailBundlingRes,
        barangMasukRes,
        riwayatHargaRes,
      ] = await Promise.all([
        supabase.from('pengaturan_toko').select('*').limit(1),
        supabase.from('produk').select('*'),
        supabase.from('pelanggan').select('*'),
        supabase.from('pesanan_antar').select('*').order('waktu_pesan', { ascending: false }),
        supabase.from('detail_pesanan').select('*'),
        supabase.from('transaksi').select('*').order('waktu', { ascending: false }),
        supabase.from('detail_transaksi').select('*'),
        supabase.from('kasbon').select('*').order('tanggal', { ascending: false }),
        supabase.from('promo_bundling').select('*').order('id_promo', { ascending: false }),
        supabase.from('detail_bundling').select('*'),
        supabase.from('barang_masuk').select('*').order('tgl_exp', { ascending: true }),
        supabase.from('riwayat_harga').select('*').order('tanggal', { ascending: false }),
      ]);

      const firstError = [
        pengaturanRes.error,
        produkRes.error,
        pelangganRes.error,
        pesananRes.error,
        detailPesananRes.error,
        transaksiRes.error,
        detailTransaksiRes.error,
        kasbonRes.error,
        promoRes.error,
        detailBundlingRes.error,
        barangMasukRes.error,
        riwayatHargaRes.error,
      ].find(Boolean);

      if (firstError) {
        setSupabaseStatus('error');
        setSupabaseError(firstError.message);
        return;
      }

      setSupabaseStatus('connected');
      setSupabaseError(null);

      // pengaturan_toko
      const settingRow = pengaturanRes.data?.[0];
      if (settingRow) {
        setStoreSettingId(settingRow.id_pengaturan ?? 1);
        if (typeof settingRow.layanan_antar_aktif === 'boolean') {
          setIsStoreOpen(settingRow.layanan_antar_aktif);
        }
        const jb = String(settingRow.jam_buka || '07:00:00').slice(0, 5);
        const jt = String(settingRow.jam_tutup || '21:00:00').slice(0, 5);
        setStoreInfo({
          name: settingRow.nama_toko || STORE_INFO.name,
          tagline: STORE_INFO.tagline,
          openHours: `${jt} WIB`,
          openRange: `${jb} – ${jt} WIB`,
          jamBuka: jb,
          jamTutup: jt,
          phone: normalizePhoneForWa(settingRow.no_hp_toko || STORE_INFO.phone),
          rawPhone: settingRow.no_hp_toko || STORE_INFO.phone,
          minDeliveryOrder: Number(settingRow.minimal_pemesanan ?? MIN_ORDER_DELIVERY),
          pinHash: String(settingRow.pin_hash || '1234'),
        });
      }

      // produk
      const produkMap = new Map();
      if (Array.isArray(produkRes.data) && produkRes.data.length > 0) {
        const mappedProducts = produkRes.data.map(mapDbProduct);
        mappedProducts.forEach((p) => produkMap.set(p.dbId, p));
        setProducts(mappedProducts);
      }

      // pelanggan lookup map
      const pelangganMap = new Map();
      (pelangganRes.data || []).forEach((c) => {
        pelangganMap.set(c.id_pelanggan, c);
      });

      // pesanan_antar + detail_pesanan
      if (Array.isArray(pesananRes.data) && pesananRes.data.length > 0) {
        setOrders(
          pesananRes.data.map((row) =>
            mapDbOrder(row, detailPesananRes.data || [], pelangganMap, produkMap)
          )
        );
      }

      // transaksi + detail_transaksi
      if (Array.isArray(transaksiRes.data) && transaksiRes.data.length > 0) {
        setTransactions(
          transaksiRes.data.map((row) =>
            mapDbTransaction(row, detailTransaksiRes.data || [], produkMap)
          )
        );
      }

      // kasbon
      if (Array.isArray(kasbonRes.data)) {
        const openKasbon = kasbonRes.data
          .map((row) => mapDbKasbon(row, pelangganMap))
          .filter((k) => k.amount > 0);
        if (openKasbon.length > 0) {
          setKasbonList(openKasbon);
        }
      }

      // promo_bundling + detail_bundling
      if (Array.isArray(promoRes.data)) {
        const mappedPromos = promoRes.data.map((row) =>
          mapDbPromo(row, detailBundlingRes.data || [], produkMap)
        );
        setPromos(mappedPromos);
        writeStoredJson(PROMOS_STORAGE_KEY, mappedPromos);
      }

      // barang_masuk
      if (Array.isArray(barangMasukRes.data)) {
        const mappedBm = barangMasukRes.data.map((row) =>
          mapDbBarangMasuk(row, produkMap)
        );
        setBarangMasuk(mappedBm);
        writeStoredJson(BARANG_MASUK_STORAGE_KEY, mappedBm);
      }

      // riwayat_harga
      if (Array.isArray(riwayatHargaRes.data)) {
        const mappedRh = riwayatHargaRes.data.map((row) =>
          mapDbRiwayatHarga(row, produkMap)
        );
        setRiwayatHarga(mappedRh);
        writeStoredJson(RIWAYAT_HARGA_STORAGE_KEY, mappedRh);
      }
    } catch (err) {
      setSupabaseStatus('error');
      setSupabaseError(err?.message || 'Gagal terhubung ke Supabase');
    }
  }, []);

  // Initial load + Realtime subscription
  useEffect(() => {
    if (!supabase) return;

    refreshFromSupabase();

    const channel = supabase
      .channel('toko-yuli-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pengaturan_toko' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'produk' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pelanggan' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pesanan_antar' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transaksi' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'kasbon' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pembayaran_kasbon' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_bundling' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'detail_bundling' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'barang_masuk' }, refreshFromSupabase)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'riwayat_harga' }, refreshFromSupabase)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshFromSupabase]);

  // Helper: upsert pelanggan by no_hp in Supabase
  const upsertPelangganInDb = async ({ name, phone, address }) => {
    if (!supabase) return null;
    const normalizedPhone = normalizePhoneForWa(phone);
    if (!normalizedPhone) return null;

    const { data, error } = await supabase
      .from('pelanggan')
      .upsert(
        {
          nama: name?.trim() || 'Pelanggan Toko Yuli',
          no_hp: normalizedPhone,
          alamat: address?.trim() || '',
          setuju_data: true,
        },
        { onConflict: 'no_hp' }
      )
      .select()
      .limit(1);

    if (error) {
      console.warn('Supabase upsert pelanggan skipped:', error.message);
      return null;
    }
    return data?.[0] ?? null;
  };

  const toggleStoreOpen = async () => {
    const next = !isStoreOpen;
    setIsStoreOpen(next);
    writeStoredJson(STORE_OPEN_STORAGE_KEY, next);

    if (supabase) {
      const targetId = storeSettingId ?? 1;
      const { error } = await supabase
        .from('pengaturan_toko')
        .update({ layanan_antar_aktif: next })
        .eq('id_pengaturan', targetId);
      if (error) {
        console.warn('Supabase update pengaturan_toko skipped:', error.message);
      } else {
        refreshFromSupabase();
      }
    }
  };

  const saveCustomer = async (profile) => {
    const cleaned = {
      id: customer.id || null,
      name: profile.name?.trim() || '',
      phone: profile.phone?.trim() || '',
      address: profile.address?.trim() || '',
    };
    setCustomer(cleaned);
    writeStoredJson(CUSTOMER_STORAGE_KEY, cleaned);

    const dbCustomer = await upsertPelangganInDb(cleaned);
    if (dbCustomer) {
      const withId = { ...cleaned, id: dbCustomer.id_pelanggan };
      setCustomer(withId);
      writeStoredJson(CUSTOMER_STORAGE_KEY, withId);
    }
  };

  const addToCart = (itemId, delta = 1) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + delta,
    }));
  };

  const decrementCart = (itemId) => {
    setCart((prev) => {
      const nextQty = (prev[itemId] || 0) - 1;
      if (nextQty <= 0) {
        const { [itemId]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const clearCart = () => setCart({});

  const allCatalogItems = useMemo(() => [...products, ...promos], [products, promos]);

  const cartItems = useMemo(
    () =>
      allCatalogItems
        .filter((item) => (cart[item.id] || 0) > 0)
        .map((item) => ({
          ...item,
          quantity: cart[item.id],
          subtotal: item.price * cart[item.id],
        })),
    [allCatalogItems, cart]
  );

  const cartTotalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartTotalPrice = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems]
  );

  const minOrderDelivery = storeInfo.minDeliveryOrder || MIN_ORDER_DELIVERY;
  const remainingForDelivery = Math.max(0, minOrderDelivery - cartTotalPrice);
  const isDeliveryEligible = cartTotalPrice >= minOrderDelivery;

  const upsertKasbon = (customerName, amount, note, phone = '', address = '') => {
    const cleanName = String(customerName || '').trim();
    const numericAmount = Number(amount) || 0;
    const normalizedPhone = normalizePhoneForWa(phone);
    if (!cleanName || numericAmount <= 0) return;

    setKasbonList((prev) => {
      const existing = prev.find(
        (k) =>
          k.customerName.toLowerCase() === cleanName.toLowerCase() ||
          (normalizedPhone && normalizePhoneForWa(k.phone) === normalizedPhone)
      );
      let next;
      if (existing) {
        next = prev.map((k) =>
          k.id === existing.id
            ? {
                ...k,
                amount: k.amount + numericAmount,
                lastNote: note,
                phone: normalizedPhone || k.phone,
                address: address || k.address,
                badge: 'Baru saja',
              }
            : k
        );
      } else {
        next = [
          {
            id: `kasbon-${Date.now()}`,
            customerName: cleanName,
            address: address || 'Pelanggan Toko Yuli',
            phone: normalizedPhone || STORE_INFO.phone,
            amount: numericAmount,
            lastNote: note,
            daysAgo: 0,
            badge: 'Baru saja',
          },
          ...prev,
        ];
      }
      writeStoredJson(KASBON_STORAGE_KEY, next);
      return next;
    });
  };

  const placeOrder = async ({ addressNote, paymentMethod }) => {
    const normalizedPhone = normalizePhoneForWa(customer.phone);
    const resolvedAddress =
      addressNote?.trim() || customer.address?.trim() || 'Ambil / antar sekitar warung';
    const dbMetodeBayar = String(paymentMethod || '').toLowerCase().includes('kasbon')
      ? 'Kasbon'
      : 'Tunai';

    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: 'Baru saja',
      customerName: customer.name || 'Pelanggan Toko Yuli',
      customerPhone: normalizedPhone,
      address: resolvedAddress,
      paymentMethod: dbMetodeBayar,
      status: 'baru',
      total: Math.round(cartTotalPrice),
      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        isPromo: Boolean(item.isPromo),
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),
    };

    if (supabase) {
      let dbCustomer = await upsertPelangganInDb({
        name: newOrder.customerName,
        phone: normalizedPhone,
        address: resolvedAddress,
      });

      if (!dbCustomer && normalizedPhone) {
        const { data: existingCust } = await supabase
          .from('pelanggan')
          .select('id_pelanggan')
          .eq('no_hp', normalizedPhone)
          .limit(1);
        dbCustomer = existingCust?.[0] ?? null;
      }

      const orderPayload = {
        id_pelanggan: dbCustomer?.id_pelanggan ?? customer.id ?? null,
        id_transaksi: null,
        waktu_pesan: new Date().toISOString(),
        total: newOrder.total,
        metode_bayar: dbMetodeBayar,
        alamat_antar: resolvedAddress,
        status: 'baru',
      };

      const { data: orderData, error: orderErr } = await supabase
        .from('pesanan_antar')
        .insert(orderPayload)
        .select()
        .limit(1);

      if (orderErr || !orderData?.[0]) {
        console.error('Supabase INSERT pesanan_antar gagal:', orderErr, orderPayload);
        throw new Error(orderErr?.message || 'Gagal menyimpan pesanan ke tabel pesanan_antar.');
      }

      const dbOrderId = orderData[0].id_pesanan;
      const detailPayload = newOrder.items.map((item) => {
        const row = {
          id_pesanan: dbOrderId,
          id_produk: item.isPromo ? null : item.id,
          jumlah: item.quantity,
          harga_satuan: item.price,
        };
        if (item.isPromo) {
          row.id_promo = item.id;
        }
        return row;
      });

      const { error: detailErr } = await supabase
        .from('detail_pesanan')
        .insert(detailPayload);

      if (detailErr) {
        console.error('Supabase INSERT detail_pesanan gagal:', detailErr, detailPayload);
        throw new Error(detailErr.message || 'Gagal menyimpan detail pesanan ke tabel detail_pesanan.');
      }

      newOrder.id = String(dbOrderId);
      newOrder.dbId = dbOrderId;
      await refreshFromSupabase();
    }

    setOrders((prev) => {
      const updated = [newOrder, ...prev.filter((o) => o.id !== newOrder.id)];
      writeStoredJson(ORDERS_STORAGE_KEY, updated);
      return updated;
    });

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const isCompleting = nextStatus === 'selesai' && targetOrder.status !== 'selesai';

    setOrders((prev) => {
      const updated = prev.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus } : o
      );
      writeStoredJson(ORDERS_STORAGE_KEY, updated);
      return updated;
    });

    if (isCompleting) {
      // Compute total quantity sold per product (including bundling components)
      const soldQtyMap = new Map();
      for (const item of targetOrder.items) {
        if (item.isPromo) {
          const matchedPromo = promos.find(
            (pr) => String(pr.id) === String(item.id) || pr.name === item.name
          );
          for (const comp of matchedPromo?.items || []) {
            if (comp.id_produk) {
              soldQtyMap.set(
                comp.id_produk,
                (soldQtyMap.get(comp.id_produk) || 0) + (comp.quantity || 1) * item.quantity
              );
            }
          }
        } else {
          soldQtyMap.set(item.id, (soldQtyMap.get(item.id) || 0) + item.quantity);
        }
      }

      setProducts((prev) => {
        const next = prev.map((p) => {
          const qtySold = soldQtyMap.get(p.id) || soldQtyMap.get(p.dbId) || 0;
          if (qtySold > 0) {
            const newStock = Math.max(0, p.stock - qtySold);
            if (supabase && p.dbId) {
              supabase.from('produk').update({ stok: newStock }).eq('id_produk', p.dbId);
            }
            return { ...p, stock: newStock };
          }
          return p;
        });
        writeStoredJson(PRODUCTS_STORAGE_KEY, next);
        return next;
      });

      const isKasbon = String(targetOrder.paymentMethod || '')
        .toLowerCase()
        .includes('kasbon');
      const summaryNote = targetOrder.items
        .map((i) => `${i.name} (${i.quantity}x)`)
        .join(', ');

      if (isKasbon) {
        upsertKasbon(
          targetOrder.customerName,
          targetOrder.total,
          summaryNote,
          targetOrder.customerPhone || '',
          targetOrder.address || ''
        );
      } else {
        setTransactions((prev) => {
          const next = [
            {
              id: `TRX-${Date.now().toString().slice(-4)}`,
              time: 'Baru saja',
              customerName: targetOrder.customerName,
              paymentMethod: 'Tunai (Antar)',
              total: targetOrder.total,
              items: targetOrder.items,
            },
            ...prev,
          ];
          writeStoredJson(TRANSACTIONS_STORAGE_KEY, next);
          return next;
        });
      }
    }

    // Sync status update + transaksi + kasbon to Supabase
    if (supabase) {
      (async () => {
        try {
          if (targetOrder.dbId) {
            await supabase
              .from('pesanan_antar')
              .update({ status: nextStatus })
              .eq('id_pesanan', targetOrder.dbId);
          }

          if (isCompleting) {
            const isKasbon = String(targetOrder.paymentMethod || '')
              .toLowerCase()
              .includes('kasbon');

            let trxId = null;
            const { data: trxData, error: trxErr } = await supabase
              .from('transaksi')
              .insert({
                waktu: new Date().toISOString(),
                metode_bayar: isKasbon ? 'Kasbon' : 'Tunai',
                total: Math.round(targetOrder.total),
              })
              .select()
              .limit(1);

            if (trxErr) {
              console.warn('Supabase insert transaksi skipped:', trxErr.message);
            } else if (trxData?.[0]) {
              trxId = trxData[0].id_transaksi;
              const { error: detErr } = await supabase.from('detail_transaksi').insert(
                targetOrder.items.map((item) => ({
                  id_transaksi: trxId,
                  id_produk: item.isPromo ? null : item.id,
                  jumlah: item.quantity,
                  harga_satuan: item.price,
                }))
              );
              if (detErr) {
                console.warn('Supabase insert detail_transaksi skipped:', detErr.message);
              }
            }

            if (isKasbon) {
              let resolvedCustId = targetOrder.customerId ?? null;
              if (!resolvedCustId) {
                const dbCust = await upsertPelangganInDb({
                  name: targetOrder.customerName,
                  phone: targetOrder.customerPhone,
                  address: targetOrder.address,
                });
                resolvedCustId = dbCust?.id_pelanggan ?? null;
              }

              const kasbonPayload = {
                id_pelanggan: resolvedCustId,
                id_transaksi: trxId ?? null,
                nominal: Math.round(targetOrder.total),
                tanggal: new Date().toISOString(),
                catatan: summaryNote,
              };

              const { error: kasbonErr } = await supabase
                .from('kasbon')
                .insert(kasbonPayload)
                .select()
                .limit(1);

              if (kasbonErr) {
                console.error('Gagal insert kasbon:', kasbonErr, kasbonPayload);
              }
            }

            await refreshFromSupabase();
          }
        } catch (err) {
          console.warn('Supabase updateOrderStatus skipped:', err?.message);
        }
      })();
    }
  };

  const completePosTransaction = ({ items, total, paymentMethod, customerName }) => {
    setProducts((prev) => {
      const next = prev.map((p) => {
        const sold = items.find((i) => i.id === p.id || i.id === p.dbId);
        if (sold) {
          const newStock = Math.max(0, p.stock - sold.quantity);
          if (supabase && p.dbId) {
            supabase.from('produk').update({ stok: newStock }).eq('id_produk', p.dbId);
          }
          return { ...p, stock: newStock };
        }
        return p;
      });
      writeStoredJson(PRODUCTS_STORAGE_KEY, next);
      return next;
    });

    const isKasbon = String(paymentMethod).toLowerCase().includes('kasbon');
    const summaryNote = items.map((i) => `${i.name} (${i.quantity}x)`).join(', ');
    if (isKasbon) {
      upsertKasbon(customerName || 'Pelanggan Baru', total, summaryNote);
    }

    const nowIso = new Date().toISOString();
    const timeLabel = formatTimeWib(nowIso);
    setTransactions((prev) => {
      const next = [
        {
          id: `TRX-${Date.now().toString().slice(-4)}`,
          time: timeLabel,
          rawTime: nowIso,
          customerName: isKasbon ? customerName || 'Pelanggan Kasbon' : 'Pembeli Langsung',
          paymentMethod,
          total,
          items,
        },
        ...prev,
      ];
      writeStoredJson(TRANSACTIONS_STORAGE_KEY, next);
      return next;
    });

    // Sync POS transaction to Supabase
    if (supabase) {
      (async () => {
        try {
          const { data: trxData, error: trxErr } = await supabase
            .from('transaksi')
            .insert({
              waktu: nowIso,
              metode_bayar: isKasbon ? 'Kasbon' : 'Tunai',
              total: Math.round(total),
            })
            .select()
            .limit(1);

          if (trxErr) {
            console.error('Gagal insert transaksi Kasir:', trxErr);
            return;
          }

          if (trxData?.[0]) {
            const trxId = trxData[0].id_transaksi;
            const { error: detErr } = await supabase.from('detail_transaksi').insert(
              items.map((item) => ({
                id_transaksi: trxId,
                id_produk: item.dbId ?? item.id,
                jumlah: item.quantity,
                harga_satuan: item.price,
              }))
            );
            if (detErr) {
              console.error('Gagal insert detail_transaksi Kasir:', detErr);
            }

            if (isKasbon) {
              const matchedKasbon = kasbonList.find(
                (k) =>
                  k.customerName.toLowerCase() ===
                  String(customerName || '').trim().toLowerCase()
              );
              let resolvedCustId = matchedKasbon?.customerId ?? null;
              if (!resolvedCustId && customerName) {
                const { data: foundPel } = await supabase
                  .from('pelanggan')
                  .select('id_pelanggan')
                  .ilike('nama', String(customerName).trim())
                  .limit(1);
                resolvedCustId = foundPel?.[0]?.id_pelanggan ?? null;
              }
              const { error: kasbonErr } = await supabase.from('kasbon').insert({
                id_pelanggan: resolvedCustId,
                id_transaksi: trxId,
                nominal: Math.round(total),
                tanggal: nowIso,
                catatan: summaryNote,
              });
              if (kasbonErr) {
                console.error('Gagal insert kasbon Kasir:', kasbonErr);
              }
            }
            await refreshFromSupabase();
          }
        } catch (err) {
          console.warn('Supabase completePosTransaction skipped:', err?.message);
        }
      })();
    }
  };

  const updateProductStock = (productId, delta) => {
    let nextStock = 0;
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id === productId) {
          nextStock = Math.max(0, p.stock + delta);
          return { ...p, stock: nextStock };
        }
        return p;
      });
      writeStoredJson(PRODUCTS_STORAGE_KEY, next);
      return next;
    });

    if (supabase) {
      supabase
        .from('produk')
        .update({ stok: nextStock })
        .eq('id_produk', productId)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateProductStock skipped:', error.message);
        });
    }
  };

  const addProduct = ({ name, category, price, stock, expDate }) => {
    const newProd = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      category,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      unit: 'pcs',
      expDate: expDate || '2027-12-31',
      isNewPrice: true,
    };

    setProducts((prev) => {
      const next = [newProd, ...prev];
      writeStoredJson(PRODUCTS_STORAGE_KEY, next);
      return next;
    });

    if (supabase) {
      supabase
        .from('produk')
        .insert({
          nama: newProd.name,
          kategori: newProd.category,
          harga_jual: newProd.price,
          stok: newProd.stock,
          satuan: newProd.unit,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase addProduct skipped:', error.message);
          else refreshFromSupabase();
        });
    }
  };

  const payKasbon = (kasbonId, amountPaid) => {
    const target = kasbonList.find((k) => k.id === kasbonId);
    const numericPaid = Number(amountPaid) || 0;

    setKasbonList((prev) => {
      const next = prev
        .map((k) =>
          k.id === kasbonId
            ? { ...k, amount: Math.max(0, k.amount - numericPaid), badge: 'Baru bayar' }
            : k
        )
        .filter((k) => k.amount > 0);
      writeStoredJson(KASBON_STORAGE_KEY, next);
      return next;
    });

    if (supabase && target?.dbId) {
      (async () => {
        try {
          await supabase.from('pembayaran_kasbon').insert({
            id_kasbon: target.dbId,
            jumlah_bayar: numericPaid,
          });
          const remaining = Math.max(0, target.amount - numericPaid);
          await supabase
            .from('kasbon')
            .update({
              nominal: remaining,
            })
            .eq('id_kasbon', target.dbId);
          refreshFromSupabase();
        } catch (err) {
          console.warn('Supabase payKasbon skipped:', err?.message);
        }
      })();
    }
  };

  const todayRevenue = useMemo(
    () =>
      transactions
        .filter((t) => !String(t.paymentMethod).toLowerCase().includes('kasbon'))
        .reduce((sum, t) => sum + t.total, 0),
    [transactions]
  );

  const totalKasbon = useMemo(
    () => kasbonList.reduce((sum, k) => sum + k.amount, 0),
    [kasbonList]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 5).length,
    [products]
  );

  const createPromoBundle = async ({ nama, deskripsi, harga_paket, items = [] }) => {
    const cleanName = String(nama || '').trim();
    const numericPrice = Number(harga_paket) || 0;
    if (!cleanName || numericPrice <= 0) {
      throw new Error('Nama paket dan harga paket wajib diisi.');
    }

    if (supabase) {
      const { data: promoData, error: promoErr } = await supabase
        .from('promo_bundling')
        .insert({
          nama: cleanName,
          deskripsi: String(deskripsi || '').trim() || 'Paket hemat Toko Yuli.',
          harga_paket: numericPrice,
          status: 'aktif',
        })
        .select()
        .limit(1);

      if (promoErr || !promoData?.[0]) {
        console.error('Gagal insert promo_bundling:', promoErr);
        throw new Error(promoErr?.message || 'Gagal membuat paket bundling.');
      }

      const idPromo = promoData[0].id_promo;
      if (items.length > 0) {
        const detailRows = items.map((it) => ({
          id_promo: idPromo,
          id_produk: it.id_produk,
          jumlah: Number(it.jumlah) || 1,
        }));
        const { error: detErr } = await supabase.from('detail_bundling').insert(detailRows);
        if (detErr) {
          console.error('Gagal insert detail_bundling:', detErr);
          throw new Error(detErr.message);
        }
      }
      await refreshFromSupabase();
    }
  };

  const updatePromoBundle = async (idPromo, updates) => {
    const payload = {};
    if (updates.nama !== undefined) payload.nama = String(updates.nama).trim();
    if (updates.deskripsi !== undefined) payload.deskripsi = String(updates.deskripsi).trim();
    if (updates.harga_paket !== undefined) payload.harga_paket = Number(updates.harga_paket) || 0;
    if (updates.status !== undefined) payload.status = updates.status;

    setPromos((prev) => {
      const next = prev.map((p) =>
        p.dbId === idPromo || p.id === String(idPromo)
          ? {
              ...p,
              ...(payload.nama ? { name: payload.nama } : {}),
              ...(payload.deskripsi ? { description: payload.deskripsi } : {}),
              ...(payload.harga_paket !== undefined ? { price: payload.harga_paket } : {}),
              ...(payload.status ? { status: payload.status } : {}),
            }
          : p
      );
      writeStoredJson(PROMOS_STORAGE_KEY, next);
      return next;
    });

    if (supabase) {
      const { error } = await supabase
        .from('promo_bundling')
        .update(payload)
        .eq('id_promo', idPromo);
      if (error) {
        console.error('Gagal update promo_bundling:', error);
        throw new Error(error.message);
      }
      await refreshFromSupabase();
    }
  };

  const deletePromoBundle = async (idPromo) => {
    setPromos((prev) => {
      const next = prev.filter((p) => p.dbId !== idPromo && p.id !== String(idPromo));
      writeStoredJson(PROMOS_STORAGE_KEY, next);
      return next;
    });

    if (supabase) {
      const { error: detErr } = await supabase
        .from('detail_bundling')
        .delete()
        .eq('id_promo', idPromo);
      if (detErr) console.error('Gagal hapus detail_bundling:', detErr);

      const { error: promoErr } = await supabase
        .from('promo_bundling')
        .delete()
        .eq('id_promo', idPromo);
      if (promoErr) {
        console.error('Gagal hapus promo_bundling:', promoErr);
        throw new Error(promoErr.message);
      }
      await refreshFromSupabase();
    }
  };

  const addBarangMasuk = async ({ id_produk, jumlah, tgl_exp }) => {
    const qty = Number(jumlah) || 0;
    if (!id_produk || qty <= 0 || !tgl_exp) {
      throw new Error('Produk, jumlah masuk, dan tanggal EXP wajib diisi.');
    }

    const tglMasuk = new Date().toISOString().slice(0, 10);
    if (supabase) {
      const { error: bmErr } = await supabase.from('barang_masuk').insert({
        id_produk: Number(id_produk),
        jumlah: qty,
        tgl_masuk: tglMasuk,
        tgl_exp,
      });
      if (bmErr) {
        console.error('Gagal insert barang_masuk:', bmErr);
        throw new Error(bmErr.message);
      }
    }

    updateProductStock(Number(id_produk), qty);
    if (supabase) {
      await refreshFromSupabase();
    }
  };

  const updateProductPrice = async (idProduk, hargaBaru, catatan = '') => {
    const numericNew = Math.round(Number(hargaBaru) || 0);
    if (numericNew <= 0) {
      throw new Error('Harga baru harus lebih dari Rp 0.');
    }

    const targetProduct = products.find(
      (p) => String(p.id) === String(idProduk) || String(p.dbId) === String(idProduk)
    );
    const hargaLama = Number(targetProduct?.price ?? 0);
    const dbProductId = targetProduct?.dbId ?? Number(idProduk);

    if (supabase) {
      const { error: rhErr } = await supabase.from('riwayat_harga').insert({
        id_produk: dbProductId,
        harga_lama: hargaLama,
        harga_baru: numericNew,
        tanggal: new Date().toISOString(),
      });
      if (rhErr) {
        console.error('Gagal insert riwayat_harga:', rhErr);
        throw new Error(rhErr.message);
      }

      const { error: prodErr } = await supabase
        .from('produk')
        .update({ harga_jual: numericNew })
        .eq('id_produk', dbProductId);
      if (prodErr) {
        console.error('Gagal update harga produk:', prodErr);
        throw new Error(prodErr.message);
      }
    }

    setProducts((prev) => {
      const next = prev.map((p) =>
        String(p.id) === String(idProduk) || String(p.dbId) === String(idProduk)
          ? { ...p, price: numericNew, isNewPrice: true }
          : p
      );
      writeStoredJson(PRODUCTS_STORAGE_KEY, next);
      return next;
    });

    setRiwayatHarga((prev) => {
      const next = [
        {
          id: `rh-${Date.now()}`,
          productId: dbProductId,
          productName: targetProduct?.name ?? 'Produk',
          hargaLama,
          hargaBaru: numericNew,
          tanggal: new Date().toISOString(),
          catatan: catatan?.trim() || '',
        },
        ...prev,
      ];
      writeStoredJson(RIWAYAT_HARGA_STORAGE_KEY, next);
      return next;
    });

    if (supabase) {
      await refreshFromSupabase();
    }
  };

  const verifyOwnerPin = (inputPin) => {
    const validPin = storeInfo.pinHash || '1234';
    if (String(inputPin) === String(validPin)) {
      setOwnerAuthenticated(true);
      try {
        sessionStorage.setItem('toko_yuli_owner_auth', '1');
      } catch {
        // Ignore storage errors
      }
      return true;
    }
    return false;
  };

  const logoutOwner = () => {
    setOwnerAuthenticated(false);
    try {
      sessionStorage.removeItem('toko_yuli_owner_auth');
    } catch {
      // Ignore storage errors
    }
  };

  const updateStoreSettings = async (updates) => {
    const payload = {};
    if (updates.name !== undefined) payload.nama_toko = String(updates.name).trim();
    if (updates.rawPhone !== undefined) payload.no_hp_toko = String(updates.rawPhone).trim();
    if (updates.jamBuka !== undefined) payload.jam_buka = `${updates.jamBuka}:00`;
    if (updates.jamTutup !== undefined) payload.jam_tutup = `${updates.jamTutup}:00`;
    if (updates.minDeliveryOrder !== undefined) {
      payload.minimal_pemesanan = Number(updates.minDeliveryOrder) || 30000;
    }
    if (updates.newPin !== undefined && String(updates.newPin).length === 4) {
      payload.pin_hash = String(updates.newPin);
    }

    setStoreInfo((prev) => ({
      ...prev,
      ...(updates.name ? { name: updates.name.trim() } : {}),
      ...(updates.rawPhone
        ? { rawPhone: updates.rawPhone.trim(), phone: normalizePhoneForWa(updates.rawPhone) }
        : {}),
      ...(updates.jamBuka ? { jamBuka: updates.jamBuka } : {}),
      ...(updates.jamTutup
        ? { jamTutup: updates.jamTutup, openHours: `${updates.jamTutup} WIB` }
        : {}),
      ...(updates.jamBuka || updates.jamTutup
        ? {
            openRange: `${updates.jamBuka || storeInfo.jamBuka} – ${
              updates.jamTutup || storeInfo.jamTutup
            } WIB`,
          }
        : {}),
      ...(updates.minDeliveryOrder !== undefined
        ? { minDeliveryOrder: Number(updates.minDeliveryOrder) || 30000 }
        : {}),
      ...(updates.newPin ? { pinHash: String(updates.newPin) } : {}),
    }));

    if (supabase && Object.keys(payload).length > 0) {
      const targetId = storeSettingId ?? 1;
      const { error } = await supabase
        .from('pengaturan_toko')
        .update(payload)
        .eq('id_pengaturan', targetId);
      if (error) {
        console.error('Gagal update pengaturan_toko:', error);
        throw new Error(error.message);
      }
      await refreshFromSupabase();
    }
  };

  // Dynamic notifications from riwayatHarga + active promos + routine reminder
  const dynamicNotifications = useMemo(() => {
    const list = [];

    for (const rh of riwayatHarga.slice(0, 3)) {
      const diff = rh.hargaBaru - rh.hargaLama;
      const arah = diff > 0 ? 'naik menjadi' : 'turun menjadi';
      list.push({
        id: `rh-${rh.id}`,
        type: 'price',
        title: `Harga ${rh.productName} berubah`,
        message: `${rh.productName} kini ${arah} Rp ${Number(rh.hargaBaru).toLocaleString('id-ID')} (sebelumnya Rp ${Number(rh.hargaLama).toLocaleString('id-ID')}).`,
        time: rh.tanggal ? formatTimeWib(rh.tanggal) : 'Baru saja',
      });
    }

    for (const pr of promos.filter((p) => p.status !== 'nonaktif').slice(0, 2)) {
      list.push({
        id: `promo-${pr.id}`,
        type: 'promo',
        title: `Promo: ${pr.name}`,
        message: `${pr.description} Hanya Rp ${Number(pr.price).toLocaleString('id-ID')}${
          pr.savings > 0 ? ` (hemat Rp ${Number(pr.savings).toLocaleString('id-ID')})` : ''
        }.`,
        time: 'Berlaku hari ini',
      });
    }

    if (list.length === 0) {
      return notifications;
    }

    list.push({
      id: 'notif-routine-live',
      type: 'routine',
      title: 'Waktunya Belanja Rutin',
      message: 'Minyak goreng 1L dan gula pasir 1kg biasanya habis minggu ini. Cek stok di Toko Yuli!',
      time: 'Pengingat mingguan',
    });

    return list;
  }, [riwayatHarga, promos, notifications]);

  const value = {
    storeInfo,
    isStoreOpen,
    toggleStoreOpen,
    ownerAuthenticated,
    verifyOwnerPin,
    logoutOwner,
    updateStoreSettings,
    products,
    setProducts,
    updateProductStock,
    updateProductPrice,
    riwayatHarga,
    addProduct,
    barangMasuk,
    addBarangMasuk,
    promos,
    createPromoBundle,
    updatePromoBundle,
    deletePromoBundle,
    cart,
    addToCart,
    decrementCart,
    clearCart,
    cartItems,
    cartTotalCount,
    cartTotalPrice,
    remainingForDelivery,
    isDeliveryEligible,
    minOrderDelivery,
    customer,
    saveCustomer,
    orders,
    setOrders,
    placeOrder,
    updateOrderStatus,
    transactions,
    completePosTransaction,
    todayRevenue,
    totalKasbon,
    lowStockCount,
    notifications: dynamicNotifications,
    kasbonList,
    payKasbon,
    supabaseStatus,
    supabaseError,
    refreshFromSupabase,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
