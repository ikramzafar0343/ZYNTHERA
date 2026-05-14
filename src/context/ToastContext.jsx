/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { cn } from '@utils/cn';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    if (duration) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 min-w-[320px] max-w-md">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
              className={cn(
                "group relative flex items-center gap-4 p-5 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all",
                toast.type === 'success' && "bg-emerald-500/90 border-emerald-400 text-white shadow-emerald-500/20",
                toast.type === 'error' && "bg-red-500/90 border-red-400 text-white shadow-red-500/20",
                toast.type === 'info' && "bg-blue-600/90 border-blue-400 text-white shadow-blue-600/20",
                toast.type === 'warning' && "bg-amber-500/90 border-amber-400 text-white shadow-amber-500/20"
              )}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                {toast.type === 'success' && <Icons.FiCheckCircle size={24} aria-hidden="true" />}
                {toast.type === 'error' && <Icons.FiAlertCircle size={24} aria-hidden="true" />}
                {toast.type === 'info' && <Icons.FiInfo size={24} aria-hidden="true" />}
                {toast.type === 'warning' && <Icons.FiAlertCircle size={24} aria-hidden="true" />}
              </div>
              
              <div className="flex-1 pr-6">
                <p className="text-[13px] font-bold leading-tight tracking-tight">{toast.message}</p>
              </div>

              <button 
                onClick={() => removeToast(toast.id)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center bg-white/0 hover:bg-white/20 transition-colors"
                aria-label="Close notification"
              >
                <Icons.FiX size={18} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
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
