import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((toast) => {
          let bgColor = 'bg-emerald-600 text-white';
          let icon = <CheckCircle2 size={20} className="shrink-0 text-white" />;

          if (toast.type === 'error') {
            bgColor = 'bg-rose-600 text-white';
            icon = <AlertCircle size={20} className="shrink-0 text-white" />;
          } else if (toast.type === 'warning') {
            bgColor = 'bg-amber-600 text-white';
            icon = <AlertTriangle size={20} className="shrink-0 text-white" />;
          } else if (toast.type === 'info') {
            bgColor = 'bg-blue-600 text-white';
            icon = <Info size={20} className="shrink-0 text-white" />;
          }

          return (
            <div
              key={toast.id}
              className={`${bgColor} pointer-events-auto p-4 rounded-xl shadow-xl flex items-center justify-between space-x-3 transition-all duration-300 animate-in fade-in slide-in-from-bottom-3`}
            >
              <div className="flex items-center space-x-3 flex-1">
                {icon}
                <p className="text-sm font-medium leading-snug">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-white/80 hover:text-white p-1 rounded-md hover:bg-black/10 transition shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
