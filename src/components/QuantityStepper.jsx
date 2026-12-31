import { Minus, Plus } from 'lucide-react';

/**
 * Horizontal quantity stepper (- | qty | +) using soft cream and soft emerald pills.
 */
export default function QuantityStepper({ value = 0, onIncrement, onDecrement, itemName = 'produk' }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= 0}
        aria-label={`Kurangi ${itemName}`}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
          value <= 0
            ? 'bg-[#F6EFE2] text-[#A49E93] cursor-not-allowed'
            : 'bg-[#F6EFE2] text-[#1F2421] hover:bg-[#EDE2CE] active:scale-95'
        }`}
      >
        <Minus className="w-4 h-4" strokeWidth={2.6} />
      </button>

      <span className="min-w-[24px] text-center text-base font-extrabold text-[#1F2421] tabular-nums">
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Tambah ${itemName}`}
        className="w-9 h-9 rounded-full bg-[#E6F4EC] text-[#145A41] hover:bg-[#D5ECE0] active:scale-95 flex items-center justify-center transition-colors"
      >
        <Plus className="w-4 h-4" strokeWidth={2.6} />
      </button>
    </div>
  );
}
