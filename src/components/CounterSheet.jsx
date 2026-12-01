import { Minus, Plus } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { vibrate } from '../lib/utils';

const ACCENTS = {
  blue: 'bg-blue-600 active:bg-blue-700',
  orange: 'bg-orange-500 active:bg-orange-600',
  emerald: 'bg-emerald-600 active:bg-emerald-700',
};

/**
 * Лічильник у нижній панелі: величезна кнопка «+» на всю ширину (~35% висоти екрана),
 * щоб тиснути не дивлячись, і значно менша «−».
 */
export default function CounterSheet({ open, onClose, title, subtitle, value, onChange, accent = 'blue', max = 999 }) {
  const inc = () => {
    if (value >= max) return;
    vibrate(35);
    onChange(value + 1);
  };
  const dec = () => {
    if (value <= 0) return;
    vibrate([15, 40, 15]);
    onChange(value - 1);
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <div className="flex flex-col gap-3 pb-1">
        <div className="flex items-baseline justify-center gap-2 py-1">
          <span className="text-6xl font-black tabular-nums text-slate-900" aria-live="polite">
            {value}
          </span>
        </div>

        <button
          type="button"
          onClick={inc}
          className={`flex h-[36dvh] min-h-44 w-full select-none items-center justify-center rounded-3xl text-white shadow-lg transition-transform active:scale-[0.98] ${ACCENTS[accent] || ACCENTS.blue}`}
          aria-label="Додати 1"
        >
          <Plus size={88} strokeWidth={2.5} />
        </button>

        <button
          type="button"
          onClick={dec}
          disabled={value <= 0}
          className="flex h-14 w-full select-none items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition-transform active:scale-[0.98] active:bg-slate-200 disabled:opacity-40"
          aria-label="Відняти 1"
        >
          <Minus size={26} />
        </button>
      </div>
    </BottomSheet>
  );
}
