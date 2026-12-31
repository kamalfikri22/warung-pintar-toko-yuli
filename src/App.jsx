import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MobileShell from './components/MobileShell';
import PelangganLayout from './components/PelangganLayout';
import PemilikLayout from './components/PemilikLayout';
import { StoreProvider, useStore } from './context/StoreContext';
import WelcomePage from './pages/WelcomePage';

const BerandaPelangganPage = lazy(() => import('./pages/pelanggan/BerandaPelangganPage'));
const KeranjangPelangganPage = lazy(() => import('./pages/pelanggan/KeranjangPelangganPage'));
const MasukPelangganPage = lazy(() => import('./pages/pelanggan/MasukPelangganPage'));
const NotifikasiPelangganPage = lazy(() => import('./pages/pelanggan/NotifikasiPelangganPage'));
const PesananPelangganPage = lazy(() => import('./pages/pelanggan/PesananPelangganPage'));
const ProdukPelangganPage = lazy(() => import('./pages/pelanggan/ProdukPelangganPage'));

const PemilikBerandaPage = lazy(() => import('./pages/pemilik/PemilikBerandaPage'));
const PemilikKasirPage = lazy(() => import('./pages/pemilik/PemilikKasirPage'));
const PemilikLainnyaPage = lazy(() => import('./pages/pemilik/PemilikLainnyaPage'));
const PemilikLaporanPage = lazy(() => import('./pages/pemilik/PemilikLaporanPage'));
const PemilikLoginPage = lazy(() => import('./pages/pemilik/PemilikLoginPage'));
const PemilikStokPage = lazy(() => import('./pages/pemilik/PemilikStokPage'));

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center p-8 text-sm font-bold text-[#145A41]">
      Memuat halaman...
    </div>
  );
}

function ProtectedPemilikRoute({ children }) {
  const { ownerAuthenticated } = useStore();
  if (!ownerAuthenticated) {
    return <Navigate to="/pemilik/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <MobileShell>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<WelcomePage />} />

              {/* Rute Pelanggan */}
              <Route path="/pelanggan/masuk" element={<MasukPelangganPage />} />
              <Route path="/pelanggan" element={<PelangganLayout />}>
                <Route index element={<Navigate to="beranda" replace />} />
                <Route path="beranda" element={<BerandaPelangganPage />} />
                <Route path="produk" element={<ProdukPelangganPage />} />
                <Route path="keranjang" element={<KeranjangPelangganPage />} />
                <Route path="pesanan" element={<PesananPelangganPage />} />
                <Route path="notifikasi" element={<NotifikasiPelangganPage />} />
              </Route>

              {/* Rute Pemilik Toko (dilindungi PIN) */}
              <Route path="/pemilik/login" element={<PemilikLoginPage />} />
              <Route
                path="/pemilik"
                element={
                  <ProtectedPemilikRoute>
                    <PemilikLayout />
                  </ProtectedPemilikRoute>
                }
              >
                <Route index element={<Navigate to="beranda" replace />} />
                <Route path="beranda" element={<PemilikBerandaPage />} />
                <Route path="kasir" element={<PemilikKasirPage />} />
                <Route path="stok" element={<PemilikStokPage />} />
                <Route path="laporan" element={<PemilikLaporanPage />} />
                <Route path="lainnya" element={<PemilikLainnyaPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </MobileShell>
      </BrowserRouter>
    </StoreProvider>
  );
}
