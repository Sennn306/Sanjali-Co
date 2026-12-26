import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Calculator,
  Check,
  Cloud,
  GraduationCap,
  HeartHandshake,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { FloatingIconsBackground } from '../components/FloatingIconsBackground'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'

const ADMIN_PHONE_DISPLAY = '+62 822-5065-2074'
const ADMIN_WHATSAPP_URL =
  'https://wa.me/6282250652074?text=Halo%20Admin%20Sanjali%20Co.%2C%20saya%20ingin%20bertanya%20tentang%20aplikasi%20Sanjali%20Co.'

const NAV_LINKS = [
  { href: '#tentang', label: 'Tentang' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#harga', label: 'Harga' },
]

const ABOUT_PILLARS = [
  {
    icon: Sparkles,
    title: 'Simpel & Anti-Ribet',
    description:
      'Catat uang bulanan dan pengeluaran harian hanya dalam hitungan detik tanpa tampilan yang membingungkan.',
    tint: 'bg-[#F4EEFF]',
  },
  {
    icon: GraduationCap,
    title: 'Dirancang untuk Mahasiswa',
    description:
      'Kategori kos, makan, transport, kuliah, dan rekomendasi anggaran disesuaikan dengan ritme hidup anak perantau.',
    tint: 'bg-[#D8F3DC]',
  },
  {
    icon: Cloud,
    title: 'Tersimpan Aman di Cloud',
    description:
      'Setiap catatan tersinkron real-time dengan akunmu, siap dibuka kapan saja dari HP maupun laptop.',
    tint: 'bg-[#E9D8FD]',
  },
]

const FREE_FEATURES = [
  'Catat uang bulanan & pengeluaran',
  'Ringkasan saldo & grafik utama',
  'Maksimal 2 Wishlist aktif',
]

const PRO_FEATURES = [
  'Semua fitur Gratis',
  'Grafik lingkar lengkap di setiap bagian',
  'Budget Planner otomatis',
  'Wishlist tanpa batas',
]

export function LandingPage() {
  const { user, loading } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isSignedIn = !loading && Boolean(user)
  const ctaPath = isSignedIn ? '/home' : '/auth?tab=register'

  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b-[1.5px] border-[#1B264F]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <BrandLogo to="/" size="sm" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1 rounded-2xl bg-white/80 border-[1.5px] border-[#1B264F]/10 px-2 py-1.5"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-4 py-1.5 rounded-xl text-sm font-bold text-[#525D7A] hover:text-[#1B264F] hover:bg-[#F4EEFF] transition-all duration-200 ease-out"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {isSignedIn ? (
              <Link to="/home" className="btn-tactile-primary px-5 py-2.5 text-sm">
                <span>Buka Aplikasi</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-4 py-2.5 rounded-2xl text-sm font-bold text-[#1B264F] hover:bg-[#E9D8FD]/70 transition-all duration-200 ease-out"
                >
                  Masuk
                </Link>
                <Link to="/auth?tab=register" className="btn-tactile-primary px-5 py-2.5 text-sm">
                  <span>Mulai Gratis</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 rounded-2xl bg-white border-[1.5px] border-[#1B264F]/15 flex items-center justify-center text-[#1B264F] shadow-[0_3px_0_rgba(27,38,79,0.08)] active:translate-y-[1px] transition-all cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={2.2} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={2.2} />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t-[1.5px] border-[#1B264F]/10 bg-[#FAF7F2] px-4 py-4 space-y-3 animate-pop-in">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="px-4 py-2.5 rounded-2xl text-sm font-bold text-[#1B264F] hover:bg-[#F4EEFF] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-2 border-t border-[#1B264F]/10 flex flex-col gap-2.5">
              {isSignedIn ? (
                <Link
                  to="/home"
                  onClick={closeMobileMenu}
                  className="btn-tactile-primary w-full py-3 text-sm"
                >
                  <span>Buka Aplikasi</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    onClick={closeMobileMenu}
                    className="btn-tactile-secondary w-full py-3 text-sm"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/auth?tab=register"
                    onClick={closeMobileMenu}
                    className="btn-tactile-primary w-full py-3 text-sm"
                  >
                    Mulai Gratis
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <FloatingIconsBackground variant="landing" />
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-[1.5px] border-[#1B264F]/12 shadow-[0_3px_0_rgba(27,38,79,0.06)] text-xs font-bold text-[#1B264F]">
                <Smartphone className="w-3.5 h-3.5 text-[#1B264F] shrink-0" strokeWidth={2.2} />
                <span>Web App Ringan — Langsung Pakai di HP &amp; Laptop Tanpa Install</span>
              </div>

              <h1 className="mt-6 text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-[#1B264F] leading-[1.12]">
                Atur Uang Bulanan Kos,{' '}
                <span className="inline-block bg-[#E9D8FD] px-3 py-0.5 rounded-2xl border-[1.5px] border-[#1B264F]/10 mt-1">
                  Tanpa Drama Tanggal Tua.
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#525D7A] leading-relaxed max-w-xl">
                Sanjali Co. adalah personal finance dan wishlist tracker khusus mahasiswa yang
                bikin kiriman bulanan lebih awet, pengeluaran rapi, dan tabungan makin terkumpul
                bareng <strong className="text-[#1B264F]">Sali</strong>.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                <Link to={ctaPath} className="btn-tactile-primary px-7 py-3.5 text-sm sm:text-base">
                  <span>{isSignedIn ? 'Buka Aplikasi' : 'Mulai Gratis Sekarang'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </Link>
                <a
                  href="#fitur"
                  className="btn-tactile-secondary px-7 py-3.5 text-sm sm:text-base"
                >
                  Lihat Fitur
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-bold text-[#525D7A]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#1B4332]" strokeWidth={2.4} />
                  Gratis selamanya untuk paket dasar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#1B4332]" strokeWidth={2.4} />
                  Siap pakai dalam 1 menit
                </span>
              </div>
            </div>

            {/* Right Visual Preview: Sali + Soft Tactile Bento Mini Cards */}
            <div className="lg:col-span-6">
              <div className="space-y-5 max-w-lg mx-auto">
                {/* Sali + Greeting Bubble */}
                <div className="flex items-center justify-center sm:justify-start gap-4">
                  <div className="shrink-0">
                    <SaliMascot mood="greeting" size="lg" />
                  </div>
                  <div className="bento-card rounded-bl-md p-5 max-w-[260px]">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#525D7A]">
                      Sali siap bantu
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#1B264F] leading-snug">
                      &ldquo;Halo! Bulan ini sisa saldo kos masih aman banget buat disisihin ke
                      wishlist.&rdquo;
                    </p>
                  </div>
                </div>

                {/* Mini Bento Preview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Card 1: Balance Preview */}
                  <div className="bento-card p-6 hover:-translate-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#525D7A]">
                        Sisa Saldo Bulan Ini
                      </span>
                      <span className="w-9 h-9 rounded-xl bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/10 flex items-center justify-center shrink-0">
                        <Wallet className="w-4 h-4 text-[#1B264F]" strokeWidth={2.2} />
                      </span>
                    </div>

                    <p className="mt-3 text-2xl font-display font-extrabold text-[#1B264F] tabular-nums">
                      Rp950.000
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D8F3DC] text-[#1B4332] text-[11px] font-bold tabular-nums">
                        <TrendingUp className="w-3 h-3" strokeWidth={2.4} />
                        +Rp1.500.000
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFE5E5] text-[#9B2226] text-[11px] font-bold tabular-nums">
                        <TrendingDown className="w-3 h-3" strokeWidth={2.4} />
                        -Rp550.000
                      </span>
                    </div>

                    <div className="mt-4 h-2.5 w-full rounded-full bg-[#F4EEFF] overflow-hidden flex border border-[#1B264F]/10">
                      <div className="h-full bg-[#1B264F]" style={{ width: '37%' }} />
                      <div className="h-full bg-[#C8B6FF]" style={{ width: '63%' }} />
                    </div>
                    <p className="mt-2 text-[11px] font-medium text-[#525D7A] tabular-nums">
                      Terpakai 37% dari kiriman bulanan
                    </p>
                  </div>

                  {/* Card 2: Wishlist Preview */}
                  <div className="rounded-3xl bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/12 shadow-[0_6px_0_rgba(27,38,79,0.08)] p-6 hover:-translate-y-1 transition-all duration-200 ease-out flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D8F3DC] text-[#1B4332] text-[11px] font-bold">
                          Wishlist Aktif
                        </span>
                        <span className="w-9 h-9 rounded-xl bg-white border-[1.5px] border-[#1B264F]/10 flex items-center justify-center shrink-0">
                          <HeartHandshake className="w-4 h-4 text-[#1B264F]" strokeWidth={2.2} />
                        </span>
                      </div>

                      <p className="mt-3 text-base font-display font-extrabold text-[#1B264F] leading-snug">
                        Headphone Noise Cancelling
                      </p>

                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-[#525D7A] tabular-nums">
                          Rp315.000 / Rp450.000
                        </span>
                        <span className="text-sm font-display font-extrabold text-[#1B264F] tabular-nums">
                          70%
                        </span>
                      </div>

                      <div className="mt-2 h-2.5 w-full rounded-full bg-white border border-[#1B264F]/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1B264F] transition-all duration-500"
                          style={{ width: '70%' }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border-[1.5px] border-[#1B264F]/15 py-2 text-xs font-bold text-[#1B264F]">
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
                      <span>Nabung Cepat</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* Tentang Kami (#tentang) */}
        <section
          id="tentang"
          className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
        >
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/10 text-xs font-bold text-[#1B264F]">
              Tentang Kami
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-[#1B264F]">
              Dibangun untuk bikin uang mahasiswa lebih terkendali
            </h2>
            <p className="mt-4 text-base text-[#525D7A] leading-relaxed">
              Misi Sanjali Co. sederhana: membantu mahasiswa—terutama perantau—mengatur uang
              bulanan secara mandiri, melacak pengeluaran harian, dan mewujudkan wishlist tanpa
              mengganggu kebutuhan pokok.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {ABOUT_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <article key={pillar.title} className="bento-card p-6 hover:-translate-y-1">
                  <div
                    className={`w-12 h-12 rounded-2xl ${pillar.tint} border-[1.5px] border-[#1B264F]/12 flex items-center justify-center`}
                  >
                    <Icon className="w-6 h-6 text-[#1B264F]" strokeWidth={2.2} />
                  </div>
                  <h3 className="mt-5 text-lg font-display font-extrabold text-[#1B264F]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#525D7A] leading-relaxed">
                    {pillar.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* Showcase Fitur (#fitur) */}
        <section
          id="fitur"
          className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
        >
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D8F3DC] border-[1.5px] border-[#1B264F]/10 text-xs font-bold text-[#1B4332]">
              Fitur Utama
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-[#1B264F]">
              Semua yang kamu butuh untuk atur uang kuliah &amp; kos
            </h2>
            <p className="mt-4 text-base text-[#525D7A] leading-relaxed">
              Tiga fitur inti yang langsung terasa manfaatnya sejak hari pertama kamu menerima
              kiriman bulanan.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Fitur 1: Finance Tracker */}
            <article className="bento-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:-translate-y-1">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/12 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-[#1B264F]" strokeWidth={2.2} />
                </div>
                <h3 className="mt-5 text-xl font-display font-extrabold text-[#1B264F]">
                  Finance Tracker
                </h3>
                <p className="mt-2 text-sm text-[#525D7A] leading-relaxed">
                  Pantau pemasukan, pengeluaran, dan sisa saldo dengan grafik visual yang bersih
                  dan mudah dipahami.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF7F2] border-[1.5px] border-[#1B264F]/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#1B264F]">
                  <span>Proporsi Bulan Ini</span>
                  <span className="tabular-nums text-[#525D7A]">Rp1.170.000</span>
                </div>
                <div className="h-3 w-full rounded-full bg-white border border-[#1B264F]/10 overflow-hidden flex">
                  <div className="h-full bg-[#1B264F]" style={{ width: '47%' }} />
                  <div className="h-full bg-[#C8B6FF]" style={{ width: '30%' }} />
                  <div className="h-full bg-[#D8F3DC]" style={{ width: '23%' }} />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-[#525D7A] tabular-nums">
                  <span>Kos 47%</span>
                  <span>Makan 30%</span>
                  <span>Lainnya 23%</span>
                </div>
              </div>
            </article>

            {/* Fitur 2: Wishlist Tracker */}
            <article className="bento-card p-6 sm:p-7 flex flex-col justify-between gap-6 hover:-translate-y-1">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#D8F3DC] border-[1.5px] border-[#1B264F]/12 flex items-center justify-center">
                  <HeartHandshake className="w-6 h-6 text-[#1B264F]" strokeWidth={2.2} />
                </div>
                <h3 className="mt-5 text-xl font-display font-extrabold text-[#1B264F]">
                  Wishlist Tracker
                </h3>
                <p className="mt-2 text-sm text-[#525D7A] leading-relaxed">
                  Buat target barang impian dan pantau progres tabunganmu lengkap dengan tombol
                  nabung cepat.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF7F2] border-[1.5px] border-[#1B264F]/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#1B264F]">
                  <span>Keyboard 75%</span>
                  <span className="tabular-nums text-[#1B4332]">70% Tercapai</span>
                </div>
                <div className="h-3 w-full rounded-full bg-white border border-[#1B264F]/10 overflow-hidden">
                  <div className="h-full rounded-full bg-[#1B4332]" style={{ width: '70%' }} />
                </div>
                <p className="text-[11px] font-medium text-[#525D7A] tabular-nums">
                  Rp420.000 terkumpul dari Rp600.000
                </p>
              </div>
            </article>

            {/* Fitur 3: Smart Budget Planner (PRO) */}
            <article className="rounded-3xl bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/15 shadow-[0_6px_0_rgba(27,38,79,0.08)] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:-translate-y-1 transition-all duration-200 ease-out">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#1B264F] text-white flex items-center justify-center">
                    <Calculator className="w-6 h-6" strokeWidth={2.2} />
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1B264F] text-[#E9D8FD] text-[11px] font-extrabold tracking-wide">
                    <Sparkles className="w-3 h-3" strokeWidth={2.4} />
                    PRO
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-display font-extrabold text-[#1B264F]">
                  Smart Budget Planner
                </h3>
                <p className="mt-2 text-sm text-[#525D7A] leading-relaxed">
                  Bantuan pembagian anggaran otomatis harian, mingguan, atau bulanan agar uang
                  pokok tetap aman.
                </p>
              </div>

              <div className="rounded-2xl bg-white border-[1.5px] border-[#1B264F]/12 p-4 space-y-2">
                <p className="text-xs font-bold text-[#1B264F]">Contoh Pembagian Otomatis</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#F4EEFF] py-2 px-1">
                    <p className="text-xs font-display font-extrabold text-[#1B264F] tabular-nums">
                      35%
                    </p>
                    <p className="text-[11px] font-medium text-[#525D7A]">Makan</p>
                  </div>
                  <div className="rounded-xl bg-[#E9D8FD] py-2 px-1">
                    <p className="text-xs font-display font-extrabold text-[#1B264F] tabular-nums">
                      25%
                    </p>
                    <p className="text-[11px] font-medium text-[#525D7A]">Kos</p>
                  </div>
                  <div className="rounded-xl bg-[#D8F3DC] py-2 px-1">
                    <p className="text-xs font-display font-extrabold text-[#1B4332] tabular-nums">
                      10%
                    </p>
                    <p className="text-[11px] font-medium text-[#1B4332]">Tabung</p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Perbandingan Paket Harga (#harga) */}
        <section
          id="harga"
          className="relative overflow-hidden scroll-mt-20"
        >
          <FloatingIconsBackground variant="landing" density="light" />
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-20 sm:pb-24">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/10 text-xs font-bold text-[#1B264F]">
              Pilihan Paket
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-[#1B264F]">
              Harga ramah kantong mahasiswa
            </h2>
            <p className="mt-4 text-base text-[#525D7A] leading-relaxed">
              Mulai gratis tanpa kartu kredit. Upgrade ke Pro kapan saja kalau kamu butuh fitur
              anggaran otomatis dan wishlist tanpa batas.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
            {/* Paket Gratis */}
            <article className="bento-card p-7 sm:p-8 flex flex-col justify-between gap-8">
              <div>
                <h3 className="text-xl font-display font-extrabold text-[#1B264F]">
                  Paket Gratis
                </h3>
                <p className="mt-1.5 text-sm text-[#525D7A]">
                  Pas buat kamu yang baru mulai rutin mencatat keuangan bulanan.
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-display font-extrabold text-[#1B264F] tabular-nums">
                    Rp0
                  </span>
                  <span className="text-sm font-bold text-[#525D7A]">/ selamanya</span>
                </div>

                <ul className="mt-7 space-y-3.5">
                  {FREE_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-[#1B264F]">
                      <span className="w-5 h-5 rounded-full bg-[#D8F3DC] text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                      </span>
                      <span className="font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link to={ctaPath} className="btn-tactile-secondary w-full py-3.5 text-sm">
                <span>Mulai Gratis</span>
              </Link>
            </article>

            {/* Sanjali Pro */}
            <article className="relative rounded-3xl bg-[#F4EEFF] border-2 border-[#1B264F] shadow-[0_8px_0_rgba(27,38,79,0.12)] p-7 sm:p-8 flex flex-col justify-between gap-8">
              <div className="absolute -top-3.5 right-6">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#1B264F] text-[#E9D8FD] text-xs font-extrabold shadow-[0_3px_0_#0F1630]">
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={2.2} />
                  Paling Populer
                </span>
              </div>

              <div>
                <h3 className="text-xl font-display font-extrabold text-[#1B264F]">
                  Sanjali Pro
                </h3>
                <p className="mt-1.5 text-sm text-[#525D7A]">
                  Cocok untuk mahasiswa yang ingin perencanaan anggaran otomatis &amp; lebih
                  detail.
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-display font-extrabold text-[#1B264F] tabular-nums">
                    Rp19.999
                  </span>
                  <span className="text-sm font-bold text-[#525D7A]">/ bulan</span>
                </div>

                <ul className="mt-7 space-y-3.5">
                  {PRO_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-[#1B264F]">
                      <span className="w-5 h-5 rounded-full bg-[#1B264F] text-[#E9D8FD] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                      </span>
                      <span className="font-bold">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link to="/upgrade" className="btn-tactile-primary w-full py-3.5 text-sm">
                <span>Coba Upgrade Pro</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </Link>
            </article>
          </div>

          {/* Compact Help / Contact Admin Card */}
          <div className="bento-card p-6 sm:p-7 max-w-4xl mx-auto mt-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-[#D8F3DC] border-[1.5px] border-[#1B264F]/12 flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6 text-[#1B4332]" strokeWidth={2.2} />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-display font-extrabold text-[#1B264F]">
                  Ada pertanyaan soal Sanjali Co. atau paket Pro?
                </h3>
                <p className="mt-1 text-sm text-[#525D7A]">
                  Hubungi Admin kami langsung lewat WhatsApp — kami siap membantu.
                </p>
              </div>
            </div>

            <a
              href={ADMIN_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile-secondary w-full md:w-auto px-5 py-3 text-xs sm:text-sm shrink-0 tabular-nums"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
              <span>Chat Admin ({ADMIN_PHONE_DISPLAY})</span>
            </a>
          </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t-[1.5px] border-[#1B264F]/12 bg-white/85">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 sm:pb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <BrandLogo to="/" size="sm" />
              <p className="mt-2.5 text-sm text-[#525D7A] max-w-sm">
                Teman atur uang bulanan &amp; wishlist yang hangat, simpel, dan ramah mahasiswa
                perantau.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B264F] mb-3">
                Navigasi
              </p>
              <nav className="flex flex-wrap md:flex-col gap-x-5 gap-y-2 text-sm font-bold text-[#525D7A]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="hover:text-[#1B264F] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
                {isSignedIn ? (
                  <Link
                    to="/home"
                    className="text-[#1B264F] hover:text-[#2A3973] transition-colors"
                  >
                    Buka Aplikasi
                  </Link>
                ) : (
                  <>
                    <Link to="/auth" className="hover:text-[#1B264F] transition-colors">
                      Masuk
                    </Link>
                    <Link
                      to="/auth?tab=register"
                      className="text-[#1B264F] hover:text-[#2A3973] transition-colors"
                    >
                      Mulai Gratis
                    </Link>
                  </>
                )}
              </nav>
            </div>

            {/* Contact Person Block */}
            <div className="md:col-span-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B264F] mb-3">
                Hubungi Admin / Contact Person
              </p>
              <a
                href={ADMIN_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-2xl bg-[#F4EEFF] hover:bg-[#E9D8FD] border-[1.5px] border-[#1B264F]/12 px-4 py-3 transition-colors"
              >
                <span className="w-9 h-9 rounded-xl bg-[#D8F3DC] border border-[#1B264F]/12 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#1B4332]" strokeWidth={2.2} />
                </span>
                <div className="text-left">
                  <span className="block text-[11px] font-bold text-[#525D7A]">
                    WhatsApp Admin
                  </span>
                  <span className="block text-sm font-display font-extrabold text-[#1B264F] tabular-nums group-hover:underline">
                    {ADMIN_PHONE_DISPLAY}
                  </span>
                </div>
              </a>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#1B264F]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium text-[#525D7A]">
            <p>&copy; 2026 Sanjali Co. — Dibuat untuk Mahasiswa Indonesia</p>
            <p>Web App Ringan &middot; Responsif di HP &amp; Laptop</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={ADMIN_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi Admin Sanjali Co. via WhatsApp"
        title={`Hubungi Admin (${ADMIN_PHONE_DISPLAY})`}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#D8F3DC] hover:bg-[#C5ECCB] text-[#1B4332] border-2 border-[#1B264F] shadow-[0_4px_0_#1B264F] active:translate-y-[2px] active:shadow-[0_2px_0_#1B264F] transition-all duration-200 px-3.5 py-3 sm:px-4 sm:py-2.5"
      >
        <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2.2} />
        <span className="hidden sm:inline text-xs font-extrabold text-[#1B264F]">
          Hubungi Admin
        </span>
      </a>
    </div>
  )
}
