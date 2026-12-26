import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Sparkles } from 'lucide-react'
import { useSubscription } from '../contexts/SubscriptionContext'

export interface ProLockOverlayProps {
  children: ReactNode
  title: string
  description: string
  locked?: boolean
  className?: string
}

export function ProLockOverlay({
  children,
  title,
  description,
  locked,
  className = '',
}: ProLockOverlayProps) {
  const { isPro } = useSubscription()
  const isLocked = locked !== undefined ? locked : !isPro

  if (!isLocked) {
    return <>{children}</>
  }

  return (
    <div className={`relative overflow-hidden rounded-3xl min-h-[300px] ${className}`}>
      {/* Blurred silhouette preview of the real feature */}
      <div
        aria-hidden="true"
        className="blur-[6px] pointer-events-none select-none opacity-80 h-full"
      >
        {children}
      </div>

      {/* Frosted Glass Paywall Veil */}
      <div className="absolute inset-0 z-10 backdrop-blur-md bg-white/55 border-[1.5px] border-[#1B264F]/12 rounded-3xl flex items-center justify-center p-5 sm:p-6">
        <div className="max-w-xs w-full rounded-3xl bg-white/95 border-[1.5px] border-[#1B264F]/15 shadow-[0_6px_0_rgba(27,38,79,0.08)] p-6 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/12 flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#1B264F]" strokeWidth={2.2} />
          </div>

          <span className="mt-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1B264F] text-[#E9D8FD] text-[10px] font-extrabold tracking-wider">
            <Sparkles className="w-3 h-3" strokeWidth={2.4} />
            FITUR PRO
          </span>

          <h3 className="mt-2.5 text-base font-display font-extrabold text-[#1B264F] leading-snug">
            {title}
          </h3>
          <p className="mt-1.5 text-xs text-[#525D7A] leading-relaxed">
            {description}
          </p>

          <Link
            to="/upgrade"
            className="btn-tactile-primary mt-5 w-full py-2.5 px-4 text-xs sm:text-sm"
          >
            Buka Akses Pro
          </Link>
        </div>
      </div>
    </div>
  )
}
