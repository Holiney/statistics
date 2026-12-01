const TONES = {
  blue: { on: 'bg-blue-600 text-white', ring: 'ring-blue-200' },
  orange: { on: 'bg-orange-500 text-white', ring: 'ring-orange-200' },
  emerald: { on: 'bg-emerald-600 text-white', ring: 'ring-emerald-200' },
};

/** Плитка «назва + кількість», тап відкриває лічильник */
export default function CountTile({ label, hint, value, onClick, tone = 'blue', wide = false, icon }) {
  const t = TONES[tone] || TONES.blue;
  const has = value > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-18 items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 transition active:scale-[0.98] ${
        has ? t.ring : 'ring-slate-200'
      } ${wide ? 'col-span-2' : ''}`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon}
        <span className="min-w-0">
          <span className="block truncate font-semibold text-slate-900">{label}</span>
          {hint && <span className="block text-xs text-slate-400">{hint}</span>}
        </span>
      </span>
      <span
        className={`grid h-10 min-w-10 place-items-center rounded-xl px-2 text-lg font-bold tabular-nums ${
          has ? t.on : 'bg-slate-100 text-slate-400'
        }`}
      >
        {value || 0}
      </span>
    </button>
  );
}
