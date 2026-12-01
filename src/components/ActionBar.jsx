import { History, Loader2, Save, Send } from 'lucide-react';

/** Нижня закріплена панель: Надіслати / Зберегти / Історія */
export default function ActionBar({ onSend, onSave, onHistory, sending, disabled, accent = 'blue', total }) {
  const sendCls = {
    blue: 'bg-blue-600',
    orange: 'bg-orange-500',
    violet: 'bg-violet-600',
  }[accent];

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl gap-2 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onHistory}
          className="grid size-13 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-700 active:scale-95"
          aria-label="Історія"
        >
          <History size={22} />
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={disabled}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-900 font-semibold text-white active:scale-[0.98] disabled:opacity-40"
        >
          <Save size={19} />
          Зберегти
        </button>
        <button
          type="button"
          onClick={onSend}
          disabled={disabled || sending}
          className={`flex h-13 flex-[1.3] items-center justify-center gap-2 rounded-2xl font-semibold text-white active:scale-[0.98] disabled:opacity-40 ${sendCls}`}
        >
          {sending ? <Loader2 size={19} className="animate-spin" /> : <Send size={19} />}
          {sending ? 'Надсилаю…' : 'Надіслати'}
          {!sending && total > 0 && <span className="rounded-full bg-white/25 px-2 text-sm tabular-nums">{total}</span>}
        </button>
      </div>
    </div>
  );
}
