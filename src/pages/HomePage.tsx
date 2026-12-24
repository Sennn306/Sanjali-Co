import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronDown,
  Database,
  Eye,
  HeartHandshake,
  Loader2,
  PlusCircle,
  Receipt,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { useFinanceData } from '../hooks/useFinanceData'
import { seedStudentSampleData } from '../services/firestore'
import {
  formatRupiah,
  getCurrentMonthLabel,
  isInCurrentMonth,
} from '../utils/format'

export function HomePage() {
  const { user } = useAuth()
  const { incomes, expenses, loading, isEmpty, error } = useFinanceData()

  const [activeMenu, setActiveMenu] = useState<'cek' | 'add' | null>(null)
  const [seeding, setSeeding] = useState(false)
  const [seedMessage, setSeedMessage] = useState<string | null>(null)

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Teman'

  const monthlyStats = useMemo(() => {
    const monthlyIncome = incomes
      .filter((item) => isInCurrentMonth(item.date))
      .reduce((sum, item) => sum + item.amount, 0)
    const monthlyExpense = expenses
      .filter((item) => isInCurrentMonth(item.date))
      .reduce((sum, item) => sum + item.amount, 0)
    return {
      monthlyIncome,
      monthlyExpense,
      balance: monthlyIncome - monthlyExpense,
    }
  }, [incomes, expenses])

  const handleSeedSampleData = async () => {
    if (!user || seeding) return
    setSeeding(true)
    setSeedMessage(null)
    try {
      await seedStudentSampleData(user.uid)
      setSeedMessage('Data contoh mahasiswa berhasil ditambahkan! Yuk cek di Finance & Wishlist.')
    } catch (err) {
      console.error('Seed error:', err)
      setSeedMessage('Gagal mengisi data contoh. Coba lagi sebentar ya.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-pop-in">
        {/* Greeting Card */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#F5F0FF] via-white to-[#FAF7F2] border border-[#E9D8FD] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left flex-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9D8FD]/80 text-[#1B264F] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                {getCurrentMonthLabel()}
              </span>
              <h1 className="mt-3 text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
                Halo, {displayName}!
              </h1>
              <p className="mt-1.5 text-sm text-[#1B264F]/70 max-w-md mx-auto sm:mx-0">
                Mau cek kondisi dompet atau mau catat transaksi baru hari ini? Sali siap bantu.
              </p>

              {/* Compact monthly balance summary */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto sm:mx-0">
                <div className="rounded-2xl bg-[#1B264F] text-white px-4 py-3 text-left shadow-sm">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
                    <Wallet className="w-3.5 h-3.5 text-[#C8B6FF]" />
                    <span>Sisa Saldo Bulan Ini</span>
                  </div>
                  <p className="mt-1 text-lg font-display font-extrabold tracking-tight">
                    {loading ? '...' : formatRupiah(monthlyStats.balance)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E9D8FD] px-4 py-3 text-left">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1B264F]/65">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Pemasukan</span>
                  </div>
                  <p className="mt-1 text-base font-display font-extrabold text-[#1B264F]">
                    {loading ? '...' : formatRupiah(monthlyStats.monthlyIncome)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E9D8FD] px-4 py-3 text-left">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1B264F]/65">
                    <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                    <span>Pengeluaran</span>
                  </div>
                  <p className="mt-1 text-base font-display font-extrabold text-[#1B264F]">
                    {loading ? '...' : formatRupiah(monthlyStats.monthlyExpense)}
                  </p>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <SaliMascot mood="greeting" size="lg" />
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {seedMessage && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{seedMessage}</span>
          </div>
        )}

        {/* Optional Demo Seed Banner when empty */}
        {isEmpty && (
          <section className="rounded-3xl bg-white border-2 border-dashed border-[#C8B6FF] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-11 h-11 rounded-2xl bg-[#F5F0FF] flex items-center justify-center shrink-0">
                <Database className="w-5 h-5 text-[#7C3AED]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1B264F]">
                  Catatanmu masih kosong nih!
                </h2>
                <p className="text-xs text-[#1B264F]/65 mt-0.5">
                  Mau coba cepat saat demo? Isi otomatis uang bulanan Rp1.500.000, pengeluaran kos/makan/kuliah, & 2 wishlist.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={seeding}
              className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-[#E9D8FD] hover:bg-[#C8B6FF] text-[#1B264F] font-bold text-xs sm:text-sm px-4 py-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Isi Data Contoh Mahasiswa</span>
            </button>
          </section>
        )}

        {/* Two Large Primary Menu Choices */}
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Option 1: Mau Cek */}
            <button
              type="button"
              onClick={() => setActiveMenu((prev) => (prev === 'cek' ? null : 'cek'))}
              aria-expanded={activeMenu === 'cek'}
              className={`group text-left rounded-3xl p-6 sm:p-7 border-2 transition-all cursor-pointer ${
                activeMenu === 'cek'
                  ? 'bg-[#F5F0FF] border-[#1B264F] shadow-[0_6px_0_#1B264F]'
                  : 'bg-white border-[#E9D8FD] hover:border-[#C8B6FF] shadow-sm hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#E9D8FD] border-2 border-[#1B264F]/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Eye className="w-7 h-7 text-[#1B264F]" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    activeMenu === 'cek'
                      ? 'bg-[#1B264F] text-white'
                      : 'bg-[#F5F0FF] text-[#1B264F]/75'
                  }`}
                >
                  <span>2 menu</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      activeMenu === 'cek' ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-display font-extrabold text-[#1B264F]">
                Mau Cek
              </h2>
              <p className="mt-1.5 text-sm text-[#1B264F]/70 leading-relaxed">
                Pantau sisa saldo, proporsi pengeluaran bulanan, rencana anggaran, dan progres wishlist-mu.
              </p>

              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
                <span>{activeMenu === 'cek' ? 'Pilih tujuan di bawah' : 'Buka pilihan tracker'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Option 2: Mau Add */}
            <button
              type="button"
              onClick={() => setActiveMenu((prev) => (prev === 'add' ? null : 'add'))}
              aria-expanded={activeMenu === 'add'}
              className={`group text-left rounded-3xl p-6 sm:p-7 border-2 transition-all cursor-pointer ${
                activeMenu === 'add'
                  ? 'bg-[#1B264F] border-[#1B264F] text-white shadow-[0_6px_0_#C8B6FF]'
                  : 'bg-white border-[#E9D8FD] hover:border-[#C8B6FF] shadow-sm hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform ${
                    activeMenu === 'add'
                      ? 'bg-[#C8B6FF] text-[#1B264F]'
                      : 'bg-[#1B264F] text-white'
                  }`}
                >
                  <PlusCircle className="w-7 h-7" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    activeMenu === 'add'
                      ? 'bg-white/15 text-white'
                      : 'bg-[#F5F0FF] text-[#1B264F]/75'
                  }`}
                >
                  <span>3 menu</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      activeMenu === 'add' ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </div>

              <h2
                className={`mt-5 text-2xl font-display font-extrabold ${
                  activeMenu === 'add' ? 'text-white' : 'text-[#1B264F]'
                }`}
              >
                Mau Add
              </h2>
              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  activeMenu === 'add' ? 'text-white/80' : 'text-[#1B264F]/70'
                }`}
              >
                Catat uang bulanan baru, tambah barang wishlist, catat pengeluaran, atau bikin pembagian anggaran.
              </p>

              <div
                className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold ${
                  activeMenu === 'add' ? 'text-[#C8B6FF]' : 'text-[#7C3AED]'
                }`}
              >
                <span>{activeMenu === 'add' ? 'Pilih yang mau ditambahkan' : 'Buka pilihan input'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>

          {/* Sub-cards for "Mau Cek" */}
          {activeMenu === 'cek' && (
            <div className="bg-white border border-[#E9D8FD] rounded-3xl p-5 sm:p-6 shadow-sm animate-pop-in">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] mb-3.5">
                Mau cek yang mana?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  to="/cek/finance"
                  className="group rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 hover:bg-[#F5F0FF] hover:border-[#C8B6FF] p-5 flex items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#E9D8FD] flex items-center justify-center shrink-0">
                      <Wallet className="w-6 h-6 text-[#1B264F]" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-[#1B264F]">
                        Finance Tracker
                      </h3>
                      <p className="text-xs text-[#1B264F]/65 mt-0.5">
                        Ringkasan saldo, kategori pengeluaran & rencana anggaran
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#1B264F]/50 group-hover:text-[#1B264F] group-hover:translate-x-1 transition-all shrink-0" />
                </Link>

                <Link
                  to="/cek/wishlist"
                  className="group rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 hover:bg-[#F5F0FF] hover:border-[#C8B6FF] p-5 flex items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#C8B6FF]/60 flex items-center justify-center shrink-0">
                      <HeartHandshake className="w-6 h-6 text-[#1B264F]" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-[#1B264F]">
                        Wishlist Tracker
                      </h3>
                      <p className="text-xs text-[#1B264F]/65 mt-0.5">
                        Pantau progres tabungan & tombol cepat + Nabung
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#1B264F]/50 group-hover:text-[#1B264F] group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              </div>
            </div>
          )}

          {/* Sub-cards for "Mau Add" */}
          {activeMenu === 'add' && (
            <div className="bg-white border border-[#E9D8FD] rounded-3xl p-5 sm:p-6 shadow-sm animate-pop-in">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] mb-3.5">
                Mau tambahkan apa hari ini?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                  to="/add/pemasukan"
                  className="group rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 hover:bg-[#F5F0FF] hover:border-[#C8B6FF] p-5 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-100 flex items-center justify-center">
                      <Banknote className="w-5 h-5 text-emerald-700" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1B264F]/40 group-hover:text-[#1B264F] group-hover:translate-x-1 transition-all" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-[#1B264F]">
                      Add Uang Bulanan
                    </h3>
                    <p className="text-xs text-[#1B264F]/65 mt-0.5">
                      Kiriman ortu, beasiswa, atau part-time
                    </p>
                  </div>
                </Link>

                <Link
                  to="/add/wishlist"
                  className="group rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 hover:bg-[#F5F0FF] hover:border-[#C8B6FF] p-5 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[#E9D8FD] flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-[#7C3AED]" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1B264F]/40 group-hover:text-[#1B264F] group-hover:translate-x-1 transition-all" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-[#1B264F]">
                      Add Wishlist
                    </h3>
                    <p className="text-xs text-[#1B264F]/65 mt-0.5">
                      Target barang atau tujuan nabung baru
                    </p>
                  </div>
                </Link>

                <Link
                  to="/add/pengeluaran"
                  className="group rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 hover:bg-[#F5F0FF] hover:border-[#C8B6FF] p-5 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-rose-100 flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-rose-600" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1B264F]/40 group-hover:text-[#1B264F] group-hover:translate-x-1 transition-all" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-[#1B264F]">
                      Add Pengeluaran
                    </h3>
                    <p className="text-xs text-[#1B264F]/65 mt-0.5">
                      Catat jajan atau minta bantu bagi anggaran
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  )
}
