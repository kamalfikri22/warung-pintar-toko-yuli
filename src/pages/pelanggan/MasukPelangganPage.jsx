import { ArrowLeft, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

export default function MasukPelangganPage() {
  const navigate = useNavigate();
  const { customer, saveCustomer } = useStore();

  const [name, setName] = useState(customer.name || '');
  const [phone, setPhone] = useState(customer.phone || '');
  const [address, setAddress] = useState(customer.address || '');
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Mohon isi nama Anda terlebih dahulu.');
      return;
    }
    if (!phone.trim()) {
      setError('Mohon isi nomor HP Anda.');
      return;
    }
    if (!agreed) {
      setError('Centang persetujuan data untuk melanjutkan.');
      return;
    }

    saveCustomer({ name, phone, address });
    navigate('/pelanggan/beranda');
  };

  return (
    <div className="flex-1 flex flex-col px-5 pt-6 pb-8 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          aria-label="Kembali ke pilihan peran"
          className="w-11 h-11 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center text-[#1F2421] hover:bg-[#F3ECE0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF3DC] text-[#8A5A12] text-xs font-bold">
          <ShoppingBag className="w-3.5 h-3.5" />
          Pelanggan Toko Yuli
        </span>
      </div>

      {/* Sapaan */}
      <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#FDF3DC] text-[#8A5A12] flex items-center justify-center shrink-0">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-[#1F2421] leading-snug">
            Masuk tanpa kata sandi
          </h1>
          <p className="text-sm text-[#5C6460] mt-0.5">
            Cukup isi nama dan nomor HP, tanpa kode OTP atau verifikasi.
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E8E0D1] rounded-2xl p-5 space-y-4 shadow-sm"
      >
        <div className="space-y-1.5">
          <label htmlFor="customer-name" className="block text-sm font-bold text-[#1F2421]">
            Nama Lengkap
          </label>
          <input
            id="customer-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Contoh: Bu Sari"
            className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-4 py-3.5 text-base font-semibold text-[#1F2421] placeholder:text-[#9A948A] focus:outline-none focus:border-[#145A41]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="customer-phone" className="block text-sm font-bold text-[#1F2421]">
            Nomor HP / WhatsApp
          </label>
          <div className="flex items-center rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] focus-within:border-[#145A41] overflow-hidden">
            <span className="px-3.5 py-3.5 bg-[#F3ECE0] text-sm font-extrabold text-[#1F2421] border-r border-[#E8E0D1]">
              +62
            </span>
            <input
              id="customer-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError('');
              }}
              placeholder="813-9876-5432"
              className="w-full bg-transparent px-3.5 py-3.5 text-base font-semibold text-[#1F2421] placeholder:text-[#9A948A] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="customer-address" className="block text-sm font-bold text-[#1F2421]">
              Alamat Singkat (untuk pesan antar)
            </label>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F3ECE0] text-[#5C6460]">
              Opsional
            </span>
          </div>
          <textarea
            id="customer-address"
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Contoh: Gang Melati No. 5, dekat pos ronda"
            className="w-full rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] px-4 py-3 text-base font-medium text-[#1F2421] placeholder:text-[#9A948A] focus:outline-none focus:border-[#145A41] resize-none"
          />
        </div>

        {/* Persetujuan */}
        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FBF7EE] border border-[#E8E0D1] cursor-pointer">
          <button
            type="button"
            role="checkbox"
            aria-checked={agreed}
            onClick={() => setAgreed((v) => !v)}
            className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
              agreed
                ? 'bg-[#145A41] border-[#145A41] text-white'
                : 'bg-white border-[#C8C0B0]'
            }`}
          >
            {agreed && <Check className="w-4 h-4" strokeWidth={3} />}
          </button>
          <span className="text-xs text-[#5C6460] leading-relaxed">
            Saya setuju nama, nomor HP, dan alamat ini disimpan di perangkat untuk
            memudahkan pesan antar di Toko Yuli.
          </span>
        </label>

        {error && (
          <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all"
        >
          Masuk / Mulai Belanja
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
