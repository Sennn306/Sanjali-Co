import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  Check,
  CheckCircle2,
  Loader2,
  Receipt,
  Sparkles,
} from 'lucide-react'
import { AmountInput } from '../components/AmountInput'
import { AppLayout } from '../components/AppLayout'
import { ProLockOverlay } from '../components/ProLockOverlay'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { useSubscription } from '../contexts/SubscriptionContext'
import { addExpense, saveBudgetPlan } from '../services/firestore'
import {
  BUDGET_CATEGORIES,
  BUDGET_PERIODS,
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  type BudgetPeriod,
  type ExpenseCategory,
  type ThankYouState,
} from '../types/finance'
import { calculateBudgetPlan } from '../utils/budgetCalculator'
import { formatRupiah, getTodayISO } from '../utils/format'

type StepMode = 'choice' | 'planner' | 'direct'

export function AddExpensePage() {
  const { user } = useAuth()
  const { isPro } = useSubscription()
  const navigate = useNavigate()

  const [mode, setMode] = useState<StepMode>('choice')

  // Budget Planner state
  const [budgetAmount, setBudgetAmount] = useState(1500000)
  const [selectedCategories, setSelectedCategories] = useState<ExpenseCategory[]>([
    ...BUDGET_CATEGORIES,
  ])
  const [period, setPeriod] = useState<BudgetPeriod>('Bulanan')

  // Direct Expense state
  const [expenseAmount, setExpenseAmount] = useState(0)
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('Makan')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(getTodayISO())

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const allocations = useMemo(
    () => calculateBudgetPlan(budgetAmount, selectedCategories, period),
    [budgetAmount, selectedCategories, period],
  )

  const toggleCategory = (category: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    )
  }

  const handleSaveBudgetPlan = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!user || !isPro) return

    if (budgetAmount <= 0) {
      setError('Masukkan jumlah uang yang mau dibagi dulu ya.')
      return
    }
    if (selectedCategories.length === 0) {
      setError('Pilih minimal 1 kebutuhan/kategori untuk dibagi.')
      return
    }

    setSubmitting(true)
    try {
      await saveBudgetPlan(user.uid, {
        totalAmount: budgetAmount,
        period,
        allocations,
      })

      const state: ThankYouState = {
        type: 'budget',
        title: 'Rencana anggaranmu siap dipakai!',
        message: `Sali sudah menyimpan pembagian anggaran ${period.toLowerCase()} untuk ${selectedCategories.length} kebutuhanmu.`,
        highlight: `${formatRupiah(budgetAmount)} / ${period}`,
        trackerPath: '/cek/finance',
        trackerLabel: 'Lihat Tracker',
      }
      navigate('/thank-you', { state, replace: true })
    } catch (err) {
      console.error('Save budget plan error:', err)
      setError('Gagal menyimpan rencana anggaran. Coba lagi sebentar ya.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveExpense = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!user) return

    if (expenseAmount <= 0) {
      setError('Masukkan nominal pengeluaran yang lebih dari Rp0 ya.')
      return
    }
    if (!description.trim()) {
      setError('Kasih keterangan singkat biar kamu ingat dipakai buat apa.')
      return
    }
    if (!date) {
      setError('Pilih tanggal pengeluaran dulu ya.')
      return
    }

    setSubmitting(true)
    try {
      await addExpense(user.uid, {
        amount: expenseAmount,
        category: expenseCategory,
        description: description.trim(),
        date,
      })

      const state: ThankYouState = {
        type: 'expense',
        title: 'Pengeluaran berhasil dicatat!',
        message: `"${description.trim()}" (${expenseCategory}) sudah masuk catatan keuanganmu.`,
        highlight: `- ${formatRupiah(expenseAmount)}`,
        trackerPath: '/cek/finance',
        trackerLabel: 'Lihat Tracker',
      }
      navigate('/thank-you', { state, replace: true })
    } catch (err) {
      console.error('Add expense error:', err)
      setError('Gagal menyimpan pengeluaran. Cek koneksi atau aturan Firestore kamu ya.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-5 animate-pop-in">
        {mode === 'choice' ? (
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B264F]/70 hover:text-[#1B264F] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Menu Utama</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMode('choice')
              setError(null)
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B264F]/70 hover:text-[#1B264F] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke pilihan sebelumnya</span>
          </button>
        )}

        {/* STEP 1: Choice Screen */}
        {mode === 'choice' && (
          <div className="bg-white border border-[#E9D8FD] rounded-3xl p-6 sm:p-10 shadow-sm text-center">
            <div className="flex justify-center">
              <SaliMascot mood="noting" size="lg" />
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F0FF] border border-[#E9D8FD] text-xs font-bold text-[#7C3AED]">
              <Sparkles className="w-3.5 h-3.5" />
              Langkah 1
            </span>

            <h1 className="mt-3 text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
              Apakah kamu butuh bantuan pembagian anggaran?
            </h1>
            <p className="mt-2 text-sm text-[#1B264F]/65 max-w-md mx-auto">
              Sali bisa bantu bagi uangmu otomatis per hari/minggu, atau kamu bisa langsung catat pengeluaran.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <button
                type="button"
                onClick={() => setMode('planner')}
                className="group rounded-3xl border-2 border-[#E9D8FD] bg-[#F5F0FF]/70 hover:bg-[#F5F0FF] hover:border-[#1B264F] p-5 sm:p-6 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#1B264F] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Calculator className="w-6 h-6" strokeWidth={2.2} />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B264F] text-[#E9D8FD] text-[10px] font-extrabold tracking-wider">
                    <Sparkles className="w-3 h-3" strokeWidth={2.4} />
                    PRO
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-display font-extrabold text-[#1B264F]">
                  Ya, bantu bagi anggaran
                </h2>
                <p className="mt-1 text-xs text-[#1B264F]/70 leading-relaxed">
                  Hitung rekomendasi jatah makan, kos, transport, kuliah, hiburan, & tabungan otomatis.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('direct')}
                className="group rounded-3xl border-2 border-[#E9D8FD] bg-[#FAF7F2] hover:bg-white hover:border-[#C8B6FF] p-5 sm:p-6 transition-all cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E9D8FD] text-[#1B264F] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Receipt className="w-6 h-6" />
                </div>
                <h2 className="mt-4 text-lg font-display font-extrabold text-[#1B264F]">
                  Tidak, langsung catat pengeluaran
                </h2>
                <p className="mt-1 text-xs text-[#1B264F]/70 leading-relaxed">
                  Langsung isi nominal, kategori, keterangan, dan tanggal pengeluaranmu.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* MODE A: Budget Planner */}
        {mode === 'planner' && (
          <ProLockOverlay
            title="Smart Budget Planner"
            description="Dapatkan rekomendasi pembagian anggaran otomatis harian, mingguan, atau bulanan ala mahasiswa."
          >
          <div className="bg-white border border-[#E9D8FD] rounded-3xl p-6 sm:p-8 shadow-sm animate-pop-in">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F5F0FF]">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#E9D8FD] text-[#1B264F] text-xs font-bold">
                  Budget Planner
                </span>
                <h1 className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
                  Bantu Bagi Anggaran
                </h1>
                <p className="text-xs sm:text-sm text-[#1B264F]/65 mt-1">
                  Atur jumlah uang, pilih kebutuhan, lalu simpan rencana anggaranmu.
                </p>
              </div>
              <SaliMascot mood="noting" size="sm" className="shrink-0" />
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveBudgetPlan} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="budget-total"
                    className="block text-xs font-bold text-[#1B264F] mb-1.5"
                  >
                    Jumlah Uang yang Mau Dibagi
                  </label>
                  <AmountInput
                    id="budget-total"
                    value={budgetAmount}
                    onChange={setBudgetAmount}
                    placeholder="1.500.000"
                    required
                  />
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#1B264F] mb-1.5">
                    Periode Waktu
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F5F0FF] border border-[#E9D8FD]">
                    {BUDGET_PERIODS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          period === p
                            ? 'bg-[#1B264F] text-white shadow-sm'
                            : 'text-[#1B264F]/75 hover:text-[#1B264F]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#1B264F]">
                    Pilih Kebutuhan / Kategori
                  </span>
                  <span className="text-xs text-[#1B264F]/55">
                    {selectedCategories.length} dipilih
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BUDGET_CATEGORIES.map((category) => {
                    const selected = selectedCategories.includes(category)
                    const meta = CATEGORY_META[category]
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => toggleCategory(category)}
                        className={`text-left rounded-2xl p-3 border transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#F5F0FF] border-[#1B264F] shadow-sm'
                            : 'bg-[#FAF7F2]/70 border-[#E9D8FD] hover:bg-[#F5F0FF]/50 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: meta.color }}
                          />
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center ${
                              selected ? 'bg-[#1B264F] text-white' : 'border border-[#C8B6FF]'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-bold text-[#1B264F]">{category}</p>
                        <p className="text-[11px] text-[#1B264F]/55 leading-tight mt-0.5">
                          {meta.description}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Live recommendation breakdown */}
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E9D8FD] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-display font-extrabold text-[#1B264F] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                    Rekomendasi Pembagian Sali
                  </h2>
                  <span className="text-xs font-bold text-[#7C3AED]">
                    Total: {formatRupiah(budgetAmount)}
                  </span>
                </div>

                {allocations.length === 0 ? (
                  <p className="text-xs text-[#1B264F]/60 py-3 text-center">
                    Masukkan nominal dan pilih minimal 1 kategori untuk melihat rekomendasi.
                  </p>
                ) : (
                  <>
                    {/* Stacked bar */}
                    <div className="h-3 w-full rounded-full overflow-hidden flex bg-white mb-4">
                      {allocations.map((alloc) => (
                        <div
                          key={alloc.category}
                          style={{
                            width: `${alloc.percentage}%`,
                            backgroundColor: CATEGORY_META[alloc.category].color,
                          }}
                          title={`${alloc.category}: ${alloc.percentage}%`}
                        />
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      {allocations.map((alloc) => {
                        const meta = CATEGORY_META[alloc.category]
                        return (
                          <div
                            key={alloc.category}
                            className="bg-white border border-[#E9D8FD] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: meta.color }}
                              />
                              <div>
                                <p className="text-sm font-bold text-[#1B264F]">
                                  {alloc.category}{' '}
                                  <span className="text-xs font-semibold text-[#1B264F]/55">
                                    ({alloc.percentage}%)
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#1B264F]/60">
                                  ≈ {formatRupiah(alloc.dailyAmount)}/hari &middot;{' '}
                                  {formatRupiah(alloc.weeklyAmount)}/minggu
                                </p>
                              </div>
                            </div>
                            <p className="text-sm font-display font-extrabold text-[#1B264F] sm:text-right">
                              {formatRupiah(alloc.amount)}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || allocations.length === 0}
                className="w-full rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] disabled:opacity-60 text-white font-bold py-3.5 text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Done</span>
              </button>
            </form>
          </div>
          </ProLockOverlay>
        )}

        {/* MODE B: Direct Expense */}
        {mode === 'direct' && (
          <div className="bg-white border border-[#E9D8FD] rounded-3xl p-6 sm:p-8 shadow-sm animate-pop-in">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F5F0FF]">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
                  Pengeluaran Baru
                </span>
                <h1 className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
                  Catat Pengeluaran
                </h1>
                <p className="text-xs sm:text-sm text-[#1B264F]/65 mt-1">
                  Catat transaksi harian biar pengeluaranmu tetap terkontrol.
                </p>
              </div>
              <SaliMascot mood="noting" size="sm" className="shrink-0" />
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveExpense} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="expense-amount"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Nominal Pengeluaran
                </label>
                <AmountInput
                  id="expense-amount"
                  value={expenseAmount}
                  onChange={setExpenseAmount}
                  placeholder="25.000"
                  required
                  autoFocus
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-[#1B264F] mb-2">
                  Kategori
                </span>
                <div className="flex flex-wrap gap-2">
                  {EXPENSE_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setExpenseCategory(category)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                        expenseCategory === category
                          ? 'bg-[#1B264F] text-white border-[#1B264F] shadow-sm'
                          : 'bg-[#FAF7F2] text-[#1B264F] border-[#E9D8FD] hover:bg-[#F5F0FF]'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="expense-description"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Keterangan
                </label>
                <input
                  id="expense-description"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Makan siang warteg ayam geprek"
                  required
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                />
              </div>

              <div>
                <label
                  htmlFor="expense-date"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Tanggal
                </label>
                <input
                  id="expense-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] disabled:opacity-60 text-white font-bold py-3.5 text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Done</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
