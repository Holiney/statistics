import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const ToastContext = createContext(() => {});

const STYLES = {
  success: { cls: 'bg-emerald-600', Icon: CheckCircle2 },
  error: { cls: 'bg-rose-600', Icon: AlertTriangle },
  info: { cls: 'bg-slate-800', Icon: Info },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const show = useCallback((message, type = 'success', ms = 2600) => {
    clearTimeout(timer.current);
    setToast({ message, type, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const s = toast ? STYLES[toast.type] || STYLES.info : null;

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {toast && (
          <div
            key={toast.key}
            role="status"
            className={`toast-in pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${s.cls}`}
            onClick={() => setToast(null)}
          >
            <s.Icon size={20} className="shrink-0" />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
