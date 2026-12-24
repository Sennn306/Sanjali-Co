import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Home, LogOut, Sparkles, Wallet } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { BrandLogo } from './BrandLogo'

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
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
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E9D8FD]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <BrandLogo to="/home" size="sm" />

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/home" className={navLinkClass}>
              <Home className="w-4 h-4" />
              <span>Menu</span>
            </NavLink>
            <NavLink to="/cek/finance" className={navLinkClass}>
              <Wallet className="w-4 h-4" />
              <span>Finance</span>
            </NavLink>
            <NavLink to="/cek/wishlist" className={navLinkClass}>
              <Sparkles className="w-4 h-4" />
              <span>Wishlist</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#F5F0FF] border border-[#E9D8FD] text-xs font-semibold text-[#1B264F] max-w-[160px] truncate">
              Hai, {displayName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#1B264F]/80 hover:text-[#1B264F] hover:bg-[#F5F0FF] border border-[#E9D8FD] transition-colors cursor-pointer"
              title="Keluar dari akun"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Mobile compact nav */}
        <nav className="md:hidden border-t border-[#F5F0FF] bg-white/95 px-3 py-2 flex items-center justify-center gap-2">
          <NavLink to="/home" className={navLinkClass}>
            <Home className="w-3.5 h-3.5" />
            <span>Menu</span>
          </NavLink>
          <NavLink to="/cek/finance" className={navLinkClass}>
            <Wallet className="w-3.5 h-3.5" />
            <span>Finance</span>
          </NavLink>
          <NavLink to="/cek/wishlist" className={navLinkClass}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Wishlist</span>
          </NavLink>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <footer className="py-5 text-center text-xs text-[#1B264F]/50">
        Sanjali Co. &middot; Teman atur uang mahasiswa perantau
      </footer>
    </div>
  )
}
