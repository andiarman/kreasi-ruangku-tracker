import {
  CheckmarkCircle20Filled,
  DismissCircle20Filled,
  Info20Filled,
} from '@fluentui/react-icons';
import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState;
}

export function Toast({ toast }: ToastProps) {
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 transform transition-all duration-300 bg-navyDark text-white px-4 py-3 rounded-md neo-border shadow-neo flex items-center gap-2.5 text-xs sm:text-sm font-semibold max-w-[90vw] ${
        toast.visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-20 opacity-0 pointer-events-none'
      }`}
    >
      {toast.type === 'error' ? (
        <DismissCircle20Filled className="w-5 h-5 text-[#FF6767] shrink-0" />
      ) : toast.type === 'info' ? (
        <Info20Filled className="w-5 h-5 text-[#F5DFD3] shrink-0" />
      ) : (
        <CheckmarkCircle20Filled className="w-5 h-5 text-[#16A34A] shrink-0" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
