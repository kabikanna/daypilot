import { useToast } from '@/hooks/use-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-24 left-0 right-0 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none lg:bottom-6 lg:items-end lg:right-4 lg:left-auto lg:max-w-sm">
      <AnimatePresence>
        {toasts.map(({ id, title, description, variant }) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`pointer-events-auto w-full max-w-sm flex items-start gap-3 px-4 py-3 rounded-2xl shadow-xl border ${
              variant === 'destructive'
                ? 'bg-red-50 dark:bg-red-950/80 border-red-200/60 dark:border-red-800/50'
                : 'bg-background/95 backdrop-blur border-border/60'
            }`}
          >
            {/* Icon */}
            <div className="shrink-0 mt-0.5">
              {variant === 'destructive' ? (
                <XCircle className="w-4 h-4 text-red-500" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-primary" />
              )}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              {title && (
                <p className={`text-sm font-semibold leading-snug ${
                  variant === 'destructive' ? 'text-red-700 dark:text-red-300' : 'text-foreground'
                }`}>
                  {title}
                </p>
              )}
              {description && (
                <p className={`text-xs mt-0.5 leading-relaxed ${
                  variant === 'destructive' ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'
                }`}>
                  {description}
                </p>
              )}
            </div>

            {/* Dismiss */}
            <button
              onClick={() => dismiss(id)}
              className="shrink-0 mt-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
