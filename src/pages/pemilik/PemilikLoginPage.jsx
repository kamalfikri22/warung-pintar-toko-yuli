import { ArrowLeft, Delete, LockKeyhole, Store } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

const KEYPAD_NUMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function PemilikLoginPage() {
  const navigate = useNavigate();
  const { verifyOwnerPin, storeInfo } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 4) {
      if (verifyOwnerPin(next)) {
        navigate('/pemilik/beranda');
      } else {
        setError(`PIN salah. Coba lagi (Demo PIN: ${storeInfo.pinHash || '1234'}).`);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (verifyOwnerPin(pin)) {
      navigate('/pemilik/beranda');
    } else {
      setError(`PIN salah. Masukkan 4 angka PIN (Demo PIN: ${storeInfo.pinHash || '1234'}).`);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-5 pt-6 pb-8 space-y-5">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            aria-label="Kembali ke pilihan peran"
            className="w-11 h-11 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center text-[#1F2421] hover:bg-[#F3ECE0]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E6F4EC] text-[#145A41] text-xs font-bold">
            <Store className="w-3.5 h-3.5" />
            Pemilik Toko
          </span>
        </div>

        {/* Sapaan */}
        <div className="bg-white border border-[#E8E0D1] rounded-2xl p-4 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E6F4EC] text-[#145A41] flex items-center justify-center shrink-0">
            <LockKeyhole className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#1F2421]">
              Halo, Bu Yuli!
            </h1>
            <p className="text-sm text-[#5C6460]">
              Masukkan PIN 4 angka untuk membuka kasir & catatan toko.
            </p>
          </div>
        </div>

        {/* Kotak PIN 4 Angka */}
        <form onSubmit={handleSubmit} className="bg-white border border-[#E8E0D1] rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#1F2421]">PIN 4 Angka</span>
            <span className="px-2.5 py-1 rounded-full bg-[#FDF3DC] text-[#8A5A12] text-xs font-bold">
              Demo PIN: 1234
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-extrabold transition-colors ${
                    filled
                      ? 'bg-[#E6F4EC] border-[#145A41] text-[#145A41]'
                      : 'bg-[#FBF7EE] border-[#E8E0D1] text-[#9A948A]'
                  }`}
                >
                  {filled ? '•' : ''}
                </div>
              );
            })}
          </div>

          {error && (
            <p className="text-sm font-bold text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2.5 text-center">
              {error}
            </p>
          )}

          {/* Keypad angka besar */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {KEYPAD_NUMS.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleDigit(num)}
                className="h-14 rounded-2xl bg-[#FBF7EE] border border-[#E8E0D1] text-xl font-extrabold text-[#1F2421] hover:bg-[#F3ECE0] active:scale-95 transition-all"
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
              }}
              className="h-14 rounded-2xl bg-[#F3ECE0] text-sm font-bold text-[#5C6460] hover:bg-[#EAE1D0] active:scale-95 transition-all"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-14 rounded-2xl bg-[#FBF7EE] border border-[#E8E0D1] text-xl font-extrabold text-[#1F2421] hover:bg-[#F3ECE0] active:scale-95 transition-all"
            >
              0
            </button>

            <button
              type="button"
              aria-label="Hapus angka"
              onClick={handleBackspace}
              className="h-14 rounded-2xl bg-[#FDF3DC] text-[#8A5A12] flex items-center justify-center hover:bg-[#FAEBCA] active:scale-95 transition-all"
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#145A41] text-white font-bold text-base py-4 px-5 hover:opacity-95 active:scale-[0.99] transition-all"
          >
            Masuk ke Toko
          </button>
        </form>
      </div>
    </div>
  );
}
