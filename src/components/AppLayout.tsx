import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Crown, Home, LogOut, Sparkles, Wallet } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSubscription } from '../contexts/SubscriptionContext'
import { BrandLogo } from './BrandLogo'
import { FloatingAdminBubble } from './FloatingAdminBubble'

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const { isPro, loading: subLoading } = useSubscription()
  const navigate = useNavigate()

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Teman'

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#E9D8FD] text-[#1B264F]'
        : 'text-[#1B264F]/70 hover:bg-[#F5F0FF] hover:text-[#1B264F]'
    }`

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-[1.5px] border-[#1B264F]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <BrandLogo to="/home" size="sm" />

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/home" className={navLinkClass}>
              <Home className="w-4 h-4" strokeWidth={2.2} />
              <span>Menu</span>
            </NavLink>
            <NavLink to="/cek/finance" className={navLinkClass}>
              <Wallet className="w-4 h-4" strokeWidth={2.2} />
              <span>Finance</span>
            </NavLink>
            <NavLink to="/cek/wishlist" className={navLinkClass}>
              <Sparkles className="w-4 h-4" strokeWidth={2.2} />
              <span>Wishlist</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {!subLoading &&
              (isPro ? (
                <Link
                  to="/upgrade"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-[#1B264F] text-[#E9D8FD] border border-[#1B264F] text-[11px] font-extrabold tracking-wide shadow-[0_2px_0_#0F1630] hover:bg-[#2A3973] transition-colors"
                  title="Kelola paket Sanjali Pro"
                >
                  <Sparkles className="w-3 h-3" strokeWidth={2.4} />
                  <span>PRO</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-[#F4EEFF] border border-[#1B264F]/12 text-[10px] font-extrabold tracking-wider text-[#525D7A]">
                    FREE
                  </span>
                  <Link
                    to="/upgrade"
                    className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-[#E9D8FD] hover:bg-[#D8C3FC] border border-[#1B264F]/15 text-[#1B264F] text-[11px] font-bold transition-colors"
                  >
                    <Crown className="w-3 h-3" strokeWidth={2.2} />
                    <span>Upgrade Pro</span>
                  </Link>
                </div>
              ))}

            <span className="hidden lg:inline-flex items-center px-3 py-1 rounded-full bg-[#F5F0FF] border border-[#E9D8FD] text-xs font-semibold text-[#1B264F] max-w-[140px] truncate">
              Hai, {displayName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#1B264F]/80 hover:text-[#1B264F] hover:bg-[#F5F0FF] border border-[#1B264F]/12 transition-colors cursor-pointer"
              title="Keluar dari akun"
            >
              <LogOut className="w-4 h-4" strokeWidth={2.2} />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Mobile compact nav */}
        <nav className="md:hidden border-t border-[#F5F0FF] bg-white/95 px-3 py-2 flex items-center justify-center gap-2">
          <NavLink to="/home" className={navLinkClass}>
            <Home className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Menu</span>
          </NavLink>
          <NavLink to="/cek/finance" className={navLinkClass}>
            <Wallet className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Finance</span>
          </NavLink>
          <NavLink to="/cek/wishlist" className={navLinkClass}>
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Wishlist</span>
          </NavLink>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <footer className="pt-5 pb-20 sm:pb-6 text-center text-xs text-[#1B264F]/50">
        Sanjali Co. &middot; Teman atur uang mahasiswa perantau
      </footer>

      <FloatingAdminBubble />
    </div>
  )
}
