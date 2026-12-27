import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => remove(id), 4500);
    },
    [remove]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && <CheckCircle2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />}
            {t.type === 'error' && <AlertCircle size={18} color="#f87171" style={{ flexShrink: 0, marginTop: 2 }} />}
            {t.type === 'info' && <Info size={18} color="#a3ff12" style={{ flexShrink: 0, marginTop: 2 }} />}
            <span style={{ flex: 1 }}>{t.message}</span>
            <button onClick={() => remove(t.id)} aria-label="Dismiss notification" style={{ color: '#6e7787' }}>
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
