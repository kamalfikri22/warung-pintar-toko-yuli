import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PlaceholderPage({
  roleLabel,
  title,
  description,
  backTo = '/',
  children,
}) {
  return (
    <div className="px-5 pt-6 pb-8 space-y-5">
      <div className="flex items-center gap-3">
        <Link
          to={backTo}
          aria-label="Kembali"
          className="w-11 h-11 rounded-full bg-white border border-[#E8E0D1] flex items-center justify-center text-[#1F2421] hover:bg-[#F3ECE0] transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#145A41]">
            {roleLabel}
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F2421] leading-tight">
            {title}
          </h1>
        </div>
      </div>

      <div className="bg-white border border-[#E8E0D1] rounded-2xl p-5 space-y-3">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#FDF3DC] text-[#8A5A12]">
          Tahap 1 • Kerangka Siap
        </span>
        <p className="text-base text-[#5C6460] leading-relaxed">{description}</p>
        {children}
      </div>
    </div>
  );
}
