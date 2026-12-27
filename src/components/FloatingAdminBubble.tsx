import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Headset, MessageCircle, X } from 'lucide-react'

const ADMIN_PHONE_DISPLAY = '+62 822-5065-2074'
const ADMIN_PHONE_COPY = '+6282250652074'
const ADMIN_WHATSAPP_HELP_URL =
  'https://wa.me/6282250652074?text=Halo%20Admin%20Sanjali%20Co.%2C%20saya%20butuh%20bantuan%20terkait%20aplikasi%20Sanjali%20Co.'

export function FloatingAdminBubble() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(ADMIN_PHONE_COPY)
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-3"
    >
      {/* Mini Popover Card */}
      {open && (
        <div
          role="dialog"
          aria-label="Kontak Admin Sanjali Co."
          className="animate-pop-in w-[calc(100vw-2rem)] max-w-[300px] rounded-3xl bg-white border-[1.5px] border-[#1B264F]/15 shadow-[0_8px_0_rgba(27,38,79,0.10)] p-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2.5 pb-3 border-b border-[#1B264F]/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-2xl bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/12 flex items-center justify-center shrink-0">
                <Headset className="w-4 h-4 text-[#1B264F]" strokeWidth={2.2} />
              </span>
              <h3 className="text-sm font-display font-extrabold text-[#1B264F] leading-snug">
                Butuh Bantuan? Hubungi Admin
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup popup kontak admin"
              className="w-7 h-7 rounded-xl text-[#525D7A] hover:text-[#1B264F] hover:bg-[#F4EEFF] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>

          {/* Contact Person Info */}
          <div className="mt-4 rounded-2xl bg-[#F4EEFF] border border-[#1B264F]/12 px-3.5 py-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#525D7A]">
                Contact Person Admin
              </p>
              <p className="text-sm font-display font-extrabold text-[#1B264F] tabular-nums mt-0.5">
                {ADMIN_PHONE_DISPLAY}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPhone}
              aria-label="Salin nomor admin"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#E9D8FD] border border-[#1B264F]/12 text-[11px] font-bold text-[#1B264F] transition-colors shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1B4332]" strokeWidth={2.4} />
                  <span className="text-[#1B4332]">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" strokeWidth={2.2} />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          {/* Primary WhatsApp CTA */}
          <a
            href={ADMIN_WHATSAPP_HELP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactile-primary mt-4 w-full py-2.5 px-4 text-xs sm:text-sm"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
            <span>Chat via WhatsApp</span>
          </a>
        </div>
      )}

      {/* Tactile Bubble Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Tutup bantuan admin' : 'Chat Admin Sanjali Co.'}
        title="Chat Admin"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1B264F] hover:bg-[#2A3973] text-white border-2 border-[#1B264F] shadow-[0_4px_0_#0F1630] active:translate-y-[2px] active:shadow-[0_2px_0_#0F1630] transition-all duration-200 ease-out p-3.5 sm:px-4 sm:py-3 cursor-pointer"
      >
        {open ? (
          <X className="w-5 h-5 shrink-0" strokeWidth={2.2} />
        ) : (
          <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2.2} />
        )}
        <span className="hidden sm:inline text-xs font-extrabold tracking-wide">
          {open ? 'Tutup' : 'Chat Admin'}
        </span>
      </button>
    </div>
  )
}
