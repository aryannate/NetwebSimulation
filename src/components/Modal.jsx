import { useEffect } from 'react';
import { X } from 'lucide-react';

// Reusable centered overlay. Esc closes; clicking the backdrop closes unless
// `dismissable` is false (used for forced teaching pop-ups you must acknowledge).
export default function Modal({ children, onClose, maxWidth = 'max-w-lg', dismissable = true }) {
  useEffect(() => {
    if (!dismissable) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, dismissable]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in"
      onClick={() => dismissable && onClose?.()}
    >
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] overflow-hidden rounded-xl border border-gray-700 bg-gray-900 shadow-2xl animate-pop-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {dismissable && onClose && (
          <button
            onClick={onClose}
            className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-800 hover:text-gray-200"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
