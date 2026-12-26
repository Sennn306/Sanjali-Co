import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { SaliMascot } from '../components/SaliMascot'
import { useSubscription } from '../contexts/SubscriptionContext'
import { formatRupiah } from '../utils/format'

type PlanOptionId = 'bulanan' | 'semester'
type PaymentTab = 'qris' | 'ewallet' | 'va'

interface PlanOption {
  id: PlanOptionId
  name: string
  price: number
  periodLabel: string
  subtitle: string
  badge?: string
}

const PLAN_OPTIONS: PlanOption[] = [
  {
    id: 'bulanan',
    name: 'Sanjali Pro Bulanan',
    price: 19999,
    periodLabel: '/ bulan',
    subtitle: 'Fleksibel, cocok buat coba fitur Pro sebulan penuh.',
  },
  {
    id: 'semester',
    name: 'Sanjali Pro Semester',
    price: 49000,
    periodLabel: '/ 6 bulan',
    subtitle: 'Setara Rp8.167/bulan untuk satu semester kuliah.',
    badge: 'Hemat 59%',
  },
]

const PRO_BENEFITS = [
  {
    title: 'Grafik Lingkar Lengkap',
    desc: 'Pecahan sumber pemasukan & kategori pengeluaran yang interaktif.',
  },
  {
    title: 'Smart Budget Planner',
    desc: 'Pembagian anggaran otomatis harian, mingguan, atau bulanan.',
  },
  {
    title: 'Wishlist Tanpa Batas',
    desc: 'Buat target tabungan sebanyak yang kamu mau tanpa batas 2 item.',
  },
]

const EWALLET_PROVIDERS = [
  { id: 'GoPay', label: 'GoPay', number: '0812 3456 7890' },
  { id: 'OVO', label: 'OVO', number: '0812 3456 7890' },
  { id: 'DANA', label: 'DANA', number: '0812 3456 7890' },
  { id: 'ShopeePay', label: 'ShopeePay', number: '0812 3456 7890' },
]

const VA_PROVIDERS = [
  { id: 'BCA VA', label: 'BCA', number: '8801 0812 3456 7890' },
  { id: 'BNI VA', label: 'BNI', number: '8808 0812 3456 7890' },
  { id: 'BRI VA', label: 'BRI', number: '8802 0812 3456 7890' },
  { id: 'Mandiri VA', label: 'Mandiri', number: '8890 0812 3456 7890' },
]

const QR_MATRIX: string[] = [
  '1111111010101111111',
  '1000001001001000001',
  '1011101011101011101',
  '1011101000101011101',
  '1011101010101011101',
  '1000001001001000001',
  '1111111010101111111',
  '0000000011000000000',
  '1011011010110101101',
  '0100100101001010010',
  '1101101110101101100',
  '0000000010110100101',
  '1111111001011011010',
  '1000001011100100111',
  '1011101010011010101',
  '1011101001100111010',
  '1011101011011001101',
  '1000001010100100010',
  '1111111011010110111',
]

function StaticQrisSvg() {
  const cellSize = 8
  const quiet = 12
  const size = QR_MATRIX.length * cellSize + quiet * 2

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Kode QRIS simulasi Sanjali Co."
      className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl bg-white border-[1.5px] border-[#1B264F]/15 p-2 shadow-sm"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {QR_MATRIX.map((row, y) =>
        row.split('').map((cell, x) =>
          cell === '1' ? (
            <rect
              key={`${x}-${y}`}
              x={quiet + x * cellSize}
              y={quiet + y * cellSize}
              width={cellSize}
              height={cellSize}
              rx={1.4}
              fill="#1B264F"
            />
          ) : null,
        ),
      )}
      <rect
        x={size / 2 - 16}
        y={size / 2 - 16}
        width={32}
        height={32}
        rx={8}
        fill="#E9D8FD"
        stroke="#1B264F"
        strokeWidth={2.5}
      />
      <text
        x={size / 2}
        y={size / 2 + 5}
        textAnchor="middle"
        fontSize={13}
        fontWeight={800}
        fill="#1B264F"
        fontFamily="Outfit, sans-serif"
      >
        S.
      </text>
    </svg>
  )
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds)
  const minutes = Math.floor(clamped / 60)
  const seconds = clamped % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function formatActivationDate(millis: number | null): string {
  if (!millis) return 'Baru saja'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(millis))
}

export function UpgradePage() {
  const {
    isPro,
    plan,
    paymentMethod,
    upgradedAt,
    loading: subLoading,
    activatePro,
    resetToFree,
  } = useSubscription()

  const [selectedPlan, setSelectedPlan] = useState<PlanOptionId>('semester')
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('qris')
  const [selectedEwallet, setSelectedEwallet] = useState(EWALLET_PROVIDERS[0].id)
  const [selectedVa, setSelectedVa] = useState(VA_PROVIDERS[0].id)
  const [secondsLeft, setSecondsLeft] = useState(15 * 60)
  const [copied, setCopied] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [justUpgraded, setJustUpgraded] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isPro || paymentTab !== 'qris') return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isPro, paymentTab])

  const activePlanOption =
    PLAN_OPTIONS.find((item) => item.id === selectedPlan) ?? PLAN_OPTIONS[1]

  const currentProvider =
    paymentTab === 'ewallet'
      ? EWALLET_PROVIDERS.find((p) => p.id === selectedEwallet) ?? EWALLET_PROVIDERS[0]
      : VA_PROVIDERS.find((p) => p.id === selectedVa) ?? VA_PROVIDERS[0]

  const paymentLabel =
    paymentTab === 'qris' ? 'QRIS' : currentProvider.id

  const handleCopyNumber = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s+/g, ''))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleSimulatePayment = async () => {
    if (verifying) return
    setError(null)
    setVerifying(true)

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 1000))
      await activatePro(selectedPlan, paymentLabel)
      setJustUpgraded(true)
    } catch (err) {
      console.error('Activate Pro error:', err)
      setError(
        'Gagal mengaktifkan status Pro di Firestore. Pastikan aturan keamanan Firestore mengizinkan akses ke users/{uid}/settings/subscription.',
      )
    } finally {
      setVerifying(false)
    }
  }

  const handleResetDemo = async () => {
    if (resetting) return
    setError(null)
    setResetting(true)
    try {
      await resetToFree()
      setJustUpgraded(false)
      setSecondsLeft(15 * 60)
    } catch (err) {
      console.error('Reset to Free error:', err)
      setError('Gagal mereset status akun. Coba lagi sebentar ya.')
    } finally {
      setResetting(false)
    }
  }

  const activePlanLabel =
    plan === 'semester'
      ? 'Sanjali Pro Semester (Rp49.000 / 6 bulan)'
      : 'Sanjali Pro Bulanan (Rp19.999 / bulan)'

  return (
    <AppLayout>
      <div className="space-y-6 animate-pop-in">
        {/* Top back link + Simulation Notice Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#525D7A] hover:text-[#1B264F] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
            <span>Kembali ke Menu Utama</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/12 text-[11px] sm:text-xs font-bold text-[#1B264F]">
            <Info className="w-3.5 h-3.5 text-[#1B264F] shrink-0" strokeWidth={2.2} />
            <span>
              Mode Simulasi Pembayaran (Demo) — Transaksi tidak memotong saldo asli
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FFE5E5] border-[1.5px] border-[#9B2226]/20 px-4 py-3 text-sm text-[#9B2226] flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.2} />
            <span>{error}</span>
          </div>
        )}

        {subLoading ? (
          <div className="bento-card p-10 text-center text-sm font-semibold text-[#525D7A]">
            Memuat status langganan akunmu...
          </div>
        ) : isPro ? (
          /* Success Screen or Active Pro Status Screen */
          <section className="max-w-2xl mx-auto">
            <div className="bento-card p-7 sm:p-10 text-center">
              <div className="flex justify-center">
                <SaliMascot mood="celebrating" size="lg" />
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D8F3DC] border border-[#1B4332]/15 text-[#1B4332] text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={2.2} />
                {justUpgraded ? 'PEMBAYARAN BERHASIL (SIMULASI)' : 'STATUS LANGGANAN AKTIF'}
              </span>

              <h1 className="mt-3 text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
                {justUpgraded
                  ? 'Selamat! Akun Sanjali Pro kamu sudah aktif'
                  : 'Paket Sanjali Pro Aktif'}
              </h1>
              <p className="mt-2 text-sm text-[#525D7A] max-w-md mx-auto leading-relaxed">
                Semua fitur premium Sanjali Co. sudah terbuka di akunmu. Yuk manfaatkan grafik
                lengkap, Budget Planner otomatis, dan wishlist tanpa batas!
              </p>

              {/* Plan Details Box */}
              <div className="mt-6 rounded-2xl bg-[#F4EEFF] border-[1.5px] border-[#1B264F]/12 p-5 text-left space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
                  <span className="font-medium text-[#525D7A]">Paket Aktif</span>
                  <span className="font-display font-extrabold text-[#1B264F] tabular-nums">
                    {activePlanLabel}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm border-t border-[#1B264F]/10 pt-2.5">
                  <span className="font-medium text-[#525D7A]">Metode Pembayaran</span>
                  <span className="font-bold text-[#1B264F]">
                    {paymentMethod || 'Simulasi QRIS'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm border-t border-[#1B264F]/10 pt-2.5">
                  <span className="font-medium text-[#525D7A]">Waktu Aktivasi</span>
                  <span className="font-bold text-[#1B264F] tabular-nums">
                    {formatActivationDate(upgradedAt)}
                  </span>
                </div>
              </div>

              {/* Unlocked benefits */}
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {PRO_BENEFITS.map((b) => (
                  <span
                    key={b.title}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#1B264F]/12 text-xs font-bold text-[#1B264F]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332]" strokeWidth={2.4} />
                    {b.title}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/cek/finance"
                  className="btn-tactile-primary px-6 py-3.5 text-sm"
                >
                  <span>Buka Finance Tracker</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </Link>
                <Link
                  to="/home"
                  className="btn-tactile-secondary px-6 py-3.5 text-sm"
                >
                  <span>Ke Menu Utama</span>
                </Link>
              </div>

              {/* Demo Reset Button */}
              <div className="mt-7 pt-5 border-t border-[#1B264F]/10">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  disabled={resetting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#525D7A] hover:text-[#1B264F] hover:bg-[#F4EEFF] border border-[#1B264F]/15 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {resetting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.2} />
                  )}
                  <span>Reset ke Paket Gratis (Untuk Ulang Demo)</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* Simulated Checkout Flow */
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
                Upgrade ke Sanjali Pro
              </h1>
              <p className="mt-1 text-sm text-[#525D7A]">
                Buka seluruh fitur analitik &amp; perencanaan anggaran otomatis khusus mahasiswa.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols: Step 1 & Step 2 */}
              <div className="lg:col-span-7 space-y-6">
                {/* Step 1: Choose Plan */}
                <section className="bento-card p-6 space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#1B264F]/10">
                    <span className="w-7 h-7 rounded-xl bg-[#1B264F] text-white text-xs font-extrabold flex items-center justify-center">
                      1
                    </span>
                    <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                      Pilih Paket
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {PLAN_OPTIONS.map((option) => {
                      const active = selectedPlan === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSelectedPlan(option.id)}
                          className={`relative text-left rounded-2xl p-5 border-2 transition-all duration-200 cursor-pointer ${
                            active
                              ? 'bg-[#F4EEFF] border-[#1B264F] shadow-[0_4px_0_rgba(27,38,79,0.12)]'
                              : 'bg-[#FAF7F2]/70 border-[#1B264F]/12 hover:border-[#C8B6FF]'
                          }`}
                        >
                          {option.badge && (
                            <span className="absolute -top-2.5 right-4 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1B264F] text-[#E9D8FD] text-[10px] font-extrabold tracking-wide">
                              {option.badge}
                            </span>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-display font-extrabold text-[#1B264F]">
                              {option.name}
                            </span>
                            <span
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-[#1B264F] border-[#1B264F] text-white'
                                  : 'border-[#1B264F]/25 bg-white'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" strokeWidth={3} />}
                            </span>
                          </div>

                          <div className="mt-3 flex items-baseline gap-1">
                            <span className="text-2xl font-display font-extrabold text-[#1B264F] tabular-nums">
                              {formatRupiah(option.price)}
                            </span>
                            <span className="text-xs font-bold text-[#525D7A]">
                              {option.periodLabel}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-[#525D7A] leading-relaxed">
                            {option.subtitle}
                          </p>
                        </button>
                      )
                    })}
                  </div>

                  {/* 3 Main Benefits */}
                  <div className="rounded-2xl bg-[#FAF7F2] border border-[#1B264F]/10 p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#525D7A]">
                      Benefit yang Langsung Terbuka
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {PRO_BENEFITS.map((benefit) => (
                        <li key={benefit.title} className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#D8F3DC] text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3" strokeWidth={2.6} />
                          </span>
                          <div>
                            <p className="text-xs font-bold text-[#1B264F]">{benefit.title}</p>
                            <p className="text-[11px] text-[#525D7A] leading-snug mt-0.5">
                              {benefit.desc}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Step 2: Payment Method */}
                <section className="bento-card p-6 space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#1B264F]/10">
                    <span className="w-7 h-7 rounded-xl bg-[#1B264F] text-white text-xs font-extrabold flex items-center justify-center">
                      2
                    </span>
                    <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                      Pilih Metode Pembayaran
                    </h2>
                  </div>

                  {/* Tabs */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F4EEFF] border border-[#1B264F]/10">
                    {[
                      { id: 'qris' as const, label: 'QRIS', icon: QrCode },
                      { id: 'ewallet' as const, label: 'E-Wallet', icon: Smartphone },
                      { id: 'va' as const, label: 'Virtual Account', icon: Building2 },
                    ].map((tab) => {
                      const Icon = tab.icon
                      const active = paymentTab === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setPaymentTab(tab.id)
                            setCopied(false)
                          }}
                          className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#1B264F] text-white shadow-sm'
                              : 'text-[#525D7A] hover:text-[#1B264F]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* QRIS Panel */}
                  {paymentTab === 'qris' && (
                    <div className="rounded-2xl bg-[#FAF7F2] border border-[#1B264F]/10 p-5 flex flex-col sm:flex-row items-center gap-6">
                      <div className="shrink-0">
                        <StaticQrisSvg />
                      </div>
                      <div className="text-center sm:text-left space-y-2.5 flex-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE5E5] text-[#9B2226] text-xs font-bold tabular-nums">
                          <Clock className="w-3.5 h-3.5" strokeWidth={2.2} />
                          Berlaku {formatCountdown(secondsLeft)}
                        </span>
                        <div>
                          <p className="text-xs font-medium text-[#525D7A]">Nama Merchant</p>
                          <p className="text-base font-display font-extrabold text-[#1B264F]">
                            Sanjali Co. Official
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#525D7A]">Nominal Tagihan</p>
                          <p className="text-xl font-display font-extrabold text-[#1B264F] tabular-nums">
                            {formatRupiah(activePlanOption.price)}
                          </p>
                        </div>
                        <p className="text-[11px] text-[#525D7A] leading-relaxed">
                          Scan simulasi QRIS dengan aplikasi e-wallet/m-banking, lalu klik tombol
                          konfirmasi di samping untuk mengaktifkan akun Pro.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* E-Wallet / Virtual Account Panel */}
                  {(paymentTab === 'ewallet' || paymentTab === 'va') && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {(paymentTab === 'ewallet' ? EWALLET_PROVIDERS : VA_PROVIDERS).map(
                          (provider) => {
                            const selected =
                              paymentTab === 'ewallet'
                                ? selectedEwallet === provider.id
                                : selectedVa === provider.id
                            return (
                              <button
                                key={provider.id}
                                type="button"
                                onClick={() => {
                                  if (paymentTab === 'ewallet') {
                                    setSelectedEwallet(provider.id)
                                  } else {
                                    setSelectedVa(provider.id)
                                  }
                                  setCopied(false)
                                }}
                                className={`px-4 py-2 rounded-2xl text-xs font-bold border-[1.5px] transition-all cursor-pointer ${
                                  selected
                                    ? 'bg-[#1B264F] text-white border-[#1B264F]'
                                    : 'bg-white text-[#1B264F] border-[#1B264F]/15 hover:bg-[#F4EEFF]'
                                }`}
                              >
                                {provider.label}
                              </button>
                            )
                          },
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#FAF7F2] border border-[#1B264F]/10 p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#525D7A]">
                            {paymentTab === 'ewallet'
                              ? `Nomor Tujuan ${currentProvider.label} (Simulasi)`
                              : `Nomor Virtual Account ${currentProvider.label} (Simulasi)`}
                          </span>
                          <Wallet className="w-4 h-4 text-[#1B264F]" strokeWidth={2.2} />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white border-[1.5px] border-[#1B264F]/12 px-4 py-3">
                          <span className="text-lg font-display font-extrabold text-[#1B264F] tracking-wider tabular-nums">
                            {currentProvider.number}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyNumber(currentProvider.number)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E9D8FD] hover:bg-[#D8C3FC] text-[#1B264F] text-xs font-bold transition-colors cursor-pointer shrink-0"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                                <span>Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" strokeWidth={2.2} />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="text-[11px] text-[#525D7A]">
                          Atas nama <strong className="text-[#1B264F]">Sanjali Co. Official</strong>.
                          Tidak perlu transfer sungguhan—klik tombol konfirmasi untuk simulasi.
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* Right 5 cols: Step 3 Order Summary & Confirm */}
              <aside className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="rounded-3xl bg-[#F4EEFF] border-2 border-[#1B264F] shadow-[0_8px_0_rgba(27,38,79,0.12)] p-6 space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#1B264F]/12">
                    <span className="w-7 h-7 rounded-xl bg-[#1B264F] text-white text-xs font-extrabold flex items-center justify-center">
                      3
                    </span>
                    <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                      Ringkasan Pesanan
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#525D7A] font-medium">Paket</span>
                      <span className="font-bold text-[#1B264F] text-right">
                        {activePlanOption.name}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#525D7A] font-medium">Metode</span>
                      <span className="font-bold text-[#1B264F] text-right">
                        {paymentLabel}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#525D7A] font-medium">Biaya Admin</span>
                      <span className="font-bold text-[#1B4332]">Gratis</span>
                    </div>

                    <div className="pt-3 border-t border-[#1B264F]/15 flex items-baseline justify-between gap-3">
                      <span className="font-bold text-[#1B264F]">Total Tagihan</span>
                      <span className="text-2xl font-display font-extrabold text-[#1B264F] tabular-nums">
                        {formatRupiah(activePlanOption.price)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSimulatePayment}
                    disabled={verifying}
                    className="btn-tactile-primary w-full py-3.5 px-5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {verifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memverifikasi pembayaran...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" strokeWidth={2.2} />
                        <span>Simulasikan Pembayaran Berhasil</span>
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] font-medium text-[#525D7A] leading-relaxed">
                    Status Pro akan langsung tersimpan di akun Firebase kamu dan bisa direset kapan
                    saja untuk kebutuhan demo.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
