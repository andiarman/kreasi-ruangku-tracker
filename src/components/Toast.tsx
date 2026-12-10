import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState;
}

export function Toast({ toast }: ToastProps) {
  const icon =
    toast.type === 'error' ? '❌' : toast.type === 'info' ? '💡' : '✨';

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 transform transition-all duration-300 bg-navyDark text-white px-5 py-3 rounded-2xl neo-border shadow-neo flex items-center gap-3 text-sm font-bold ${
        toast.visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-20 opacity-0 pointer-events-none'
      }`}
    >
      <span className="text-popYellow text-lg">{icon}</span>
      <span>{toast.message}</span>
    </div>
  );
}
