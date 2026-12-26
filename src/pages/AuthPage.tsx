import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { FloatingIconsBackground } from '../components/FloatingIconsBackground'
import { SaliMascot } from '../components/SaliMascot'
import { translateAuthError, useAuth } from '../contexts/AuthContext'
import { isFirebaseConfigured } from '../lib/firebase'

export function AuthPage() {
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const fromPath = (location.state as { from?: string } | null)?.from
  const redirectTo =
    fromPath && fromPath.startsWith('/') && fromPath !== '/auth'
      ? fromPath
      : '/home'

  const tabParam = searchParams.get('tab')
  const [mode, setMode] = useState<'login' | 'register'>(
    tabParam === 'register' ? 'register' : 'login',
  )

  useEffect(() => {
    if (tabParam === 'register') {
      setMode('register')
    } else if (tabParam === 'login') {
      setMode('login')
    }
  }, [tabParam])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />
  }

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode)
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isFirebaseConfigured) {
      setError('Konfigurasi Firebase belum lengkap di file .env.')
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email yang valid dulu ya.')
      return
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter biar akunmu aman.')
      return
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Kasih nama panggilanmu dulu biar Sali bisa menyapa!')
        return
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi kata sandi belum sama nih. Coba cek lagi.')
        return
      }
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login(trimmedEmail, password)
      } else {
        await register(trimmedEmail, password, name.trim())
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(translateAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      <FloatingIconsBackground variant="auth" />

      {/* Decorative soft lavender blobs */}
      <div
        className="pointer-events-none fixed -top-24 -left-24 w-72 h-72 rounded-full bg-[#E9D8FD] opacity-60 blur-3xl z-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#C8B6FF] opacity-35 blur-3xl z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl space-y-5">
        <div className="flex justify-center lg:justify-start">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#525D7A] hover:text-[#1B264F] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left: Intro & Sali Mascot */}
        <section className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
          <BrandLogo size="lg" />

          <div className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5F0FF] border border-[#E9D8FD] text-xs font-bold text-[#1B264F]">
            <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Teman Keuangan Mahasiswa Perantau</span>
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-[#1B264F] leading-tight">
            Atur uang bulanan kos jadi lebih{' '}
            <span className="bg-[#E9D8FD] px-2 rounded-xl">tenang & seru</span>.
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[#1B264F]/75 leading-relaxed max-w-md">
            Catat kiriman bulanan, bagi anggaran otomatis, dan kejar wishlist impianmu bareng{' '}
            <strong className="text-[#1B264F]">Sali</strong> tanpa ribet!
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-[#1B264F]/85 text-left">
            {[
              'Pantau sisa saldo & pengeluaran harian dengan jelas',
              'Bantuan pembagian anggaran otomatis ala anak kos',
              'Wishlist tracker yang bikin nabung makin semangat',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4.5 h-4.5 text-[#7C3AED] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center gap-3">
            <SaliMascot mood="greeting" size="lg" />
            <div className="bg-white border border-[#E9D8FD] rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-[200px] text-left">
              <p className="text-xs font-bold text-[#7C3AED]">Sali menyapa!</p>
              <p className="text-xs text-[#1B264F]/80 mt-0.5 leading-snug">
                &ldquo;Hai! Yuk mulai catat keuanganmu bulan ini bareng aku.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Right: Auth Card */}
        <section className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="bento-card p-6 sm:p-8">
            {/* Tabs */}
            <div
              className="grid grid-cols-2 p-1 rounded-2xl bg-[#F5F0FF] border border-[#E9D8FD]"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#1B264F] text-white shadow-sm'
                    : 'text-[#1B264F]/70 hover:text-[#1B264F]'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#1B264F] text-white shadow-sm'
                    : 'text-[#1B264F]/70 hover:text-[#1B264F]'
                }`}
              >
                Daftar
              </button>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-display font-extrabold text-[#1B264F]">
                {mode === 'login' ? 'Selamat datang kembali!' : 'Buat akun barumu'}
              </h2>
              <p className="text-xs sm:text-sm text-[#1B264F]/65 mt-1">
                {mode === 'login'
                  ? 'Masuk untuk lihat saldo dan progres wishlist-mu.'
                  : 'Daftar gratis dalam 10 detik, datamu tersimpan aman.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs sm:text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-bold text-[#1B264F] mb-1.5"
                  >
                    Nama Panggilan
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Dinda, Raka, Sali..."
                    autoComplete="name"
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@kampus.ac.id"
                  autoComplete="email"
                  required
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 pl-4 pr-11 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1B264F]/50 hover:text-[#1B264F] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-bold text-[#1B264F] mb-1.5"
                  >
                    Ulangi Kata Sandi
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-tactile-primary w-full py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {mode === 'login' ? 'Masuk ke Sanjali Co.' : 'Daftar & Mulai Sekarang'}
                </span>
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#525D7A]">
              {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-bold text-[#1B264F] underline decoration-[#C8B6FF] decoration-2 underline-offset-2 hover:text-[#2A3973] cursor-pointer"
              >
                {mode === 'login' ? 'Daftar gratis di sini' : 'Masuk di sini'}
              </button>
            </p>
          </div>
        </section>
        </div>
      </div>
    </div>
  )
}
