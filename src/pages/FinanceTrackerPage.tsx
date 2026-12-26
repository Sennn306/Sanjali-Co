import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calculator,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { AmountInput } from '../components/AmountInput'
import { AppLayout } from '../components/AppLayout'
import {
  DONUT_PALETTE,
  FinanceDonutChart,
  type DonutChartDatum,
} from '../components/FinanceDonutChart'
import { ProLockOverlay } from '../components/ProLockOverlay'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { useFinanceData } from '../hooks/useFinanceData'
import {
  deleteBudgetPlan,
  deleteExpense,
  deleteIncome,
  seedStudentSampleData,
  updateExpense,
  updateIncome,
} from '../services/firestore'
import {
  CATEGORY_META,
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  SOURCE_META,
  type Expense,
  type ExpenseCategory,
  type Income,
  type IncomeSource,
} from '../types/finance'
import { formatDateID, formatRupiah } from '../utils/format'

type UnifiedTransaction =
  | { kind: 'income'; id: string; date: string; amount: number; label: string; badge: string; data: Income }
  | { kind: 'expense'; id: string; date: string; amount: number; label: string; badge: ExpenseCategory; data: Expense }

export function FinanceTrackerPage() {
  const { user } = useAuth()
  const { incomes, expenses, budgetPlans, loading, isEmpty, error } = useFinanceData()

  const [tab, setTab] = useState<'all' | 'expense' | 'income'>('all')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [seeding, setSeeding] = useState(false)

  // Edit modal state
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)

  // Edit form fields
  const [editAmount, setEditAmount] = useState(0)
  const [editDate, setEditDate] = useState('')
  const [editNote, setEditNote] = useState('')
  const [editSource, setEditSource] = useState<IncomeSource>('Orang Tua')
  const [editCategory, setEditCategory] = useState<ExpenseCategory>('Makan')

  // Delete confirmation state
  const [deletingTarget, setDeletingTarget] = useState<{
    kind: 'income' | 'expense' | 'plan'
    id: string
    label: string
  } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const summary = useMemo(() => {
    const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0)
    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0)
    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    }
  }, [incomes, expenses])

  const categoryTotals = useMemo(() => {
    const map = new Map<ExpenseCategory, number>()
    for (const exp of expenses) {
      map.set(exp.category, (map.get(exp.category) ?? 0) + exp.amount)
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage:
          summary.totalExpense > 0
            ? Math.round((amount / summary.totalExpense) * 100)
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [expenses, summary.totalExpense])

  const expenseByCategory = useMemo(() => {
    const map: Partial<Record<ExpenseCategory, number>> = {}
    for (const exp of expenses) {
      map[exp.category] = (map[exp.category] ?? 0) + exp.amount
    }
    return map
  }, [expenses])

  const activePlan = budgetPlans[0] ?? null

  const balanceChartData = useMemo<DonutChartDatum[]>(() => {
    if (summary.totalIncome === 0 && summary.totalExpense === 0) return []

    if (summary.balance >= 0) {
      return [
        { name: 'Sisa Saldo', value: summary.balance, color: '#4BB587' },
        { name: 'Pengeluaran', value: summary.totalExpense, color: '#E0569C' },
      ].filter((item) => item.value > 0)
    }

    return [
      { name: 'Tertutup Pemasukan', value: summary.totalIncome, color: '#9B72F2' },
      { name: 'Defisit', value: Math.abs(summary.balance), color: '#E0569C' },
    ].filter((item) => item.value > 0)
  }, [summary.totalIncome, summary.totalExpense, summary.balance])

  const incomeChartData = useMemo<DonutChartDatum[]>(() => {
    const map = new Map<IncomeSource, number>()
    for (const inc of incomes) {
      map.set(inc.source, (map.get(inc.source) ?? 0) + inc.amount)
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .map((item, idx) => ({
        ...item,
        color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
      }))
  }, [incomes])

  const expenseChartData = useMemo<DonutChartDatum[]>(() => {
    return categoryTotals.map((item, idx) => ({
      name: item.category,
      value: item.amount,
      color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
    }))
  }, [categoryTotals])

  const filteredTransactions = useMemo(() => {
    const merged: UnifiedTransaction[] = [
      ...incomes.map((inc) => ({
        kind: 'income' as const,
        id: inc.id,
        date: inc.date,
        amount: inc.amount,
        label: inc.note || `Pemasukan ${inc.source}`,
        badge: inc.source,
        data: inc,
      })),
      ...expenses.map((exp) => ({
        kind: 'expense' as const,
        id: exp.id,
        date: exp.date,
        amount: exp.amount,
        label: exp.description || exp.category,
        badge: exp.category,
        data: exp,
      })),
    ]

    merged.sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date)
      return b.data.createdAt - a.data.createdAt
    })

    const keyword = search.trim().toLowerCase()

    return merged.filter((item) => {
      if (tab !== 'all' && item.kind !== tab) return false
      if (categoryFilter !== 'ALL' && item.badge !== categoryFilter) return false
      if (keyword) {
        const matchLabel = item.label.toLowerCase().includes(keyword)
        const matchBadge = item.badge.toLowerCase().includes(keyword)
        if (!matchLabel && !matchBadge) return false
      }
      return true
    })
  }, [incomes, expenses, tab, categoryFilter, search])

  const filterOptions = useMemo(() => {
    if (tab === 'income') return INCOME_SOURCES
    if (tab === 'expense') return EXPENSE_CATEGORIES
    return Array.from(new Set([...EXPENSE_CATEGORIES, ...INCOME_SOURCES]))
  }, [tab])

  const openEditIncome = (income: Income) => {
    setEditingExpense(null)
    setEditingIncome(income)
    setEditAmount(income.amount)
    setEditDate(income.date)
    setEditSource(income.source)
    setEditNote(income.note)
  }

  const openEditExpense = (expense: Expense) => {
    setEditingIncome(null)
    setEditingExpense(expense)
    setEditAmount(expense.amount)
    setEditDate(expense.date)
    setEditCategory(expense.category)
    setEditNote(expense.description)
  }

  const closeEditModal = () => {
    setEditingIncome(null)
    setEditingExpense(null)
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || editAmount <= 0) return

    setSavingEdit(true)
    try {
      if (editingIncome) {
        await updateIncome(user.uid, editingIncome.id, {
          amount: editAmount,
          source: editSource,
          date: editDate,
          note: editNote,
        })
      } else if (editingExpense) {
        await updateExpense(user.uid, editingExpense.id, {
          amount: editAmount,
          category: editCategory,
          date: editDate,
          description: editNote || editCategory,
        })
      }
      closeEditModal()
    } catch (err) {
      console.error('Update transaction error:', err)
    } finally {
      setSavingEdit(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!user || !deletingTarget) return
    setDeleting(true)
    try {
      if (deletingTarget.kind === 'income') {
        await deleteIncome(user.uid, deletingTarget.id)
      } else if (deletingTarget.kind === 'expense') {
        await deleteExpense(user.uid, deletingTarget.id)
      } else {
        await deleteBudgetPlan(user.uid, deletingTarget.id)
      }
      setDeletingTarget(null)
    } catch (err) {
      console.error('Delete error:', err)
    } finally {
      setDeleting(false)
    }
  }

  const handleSeed = async () => {
    if (!user || seeding) return
    setSeeding(true)
    try {
      await seedStudentSampleData(user.uid)
    } catch (err) {
      console.error('Seed error:', err)
    } finally {
      setSeeding(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-pop-in">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/home"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B264F]/70 hover:text-[#1B264F] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Menu Utama</span>
            </Link>
            <h1 className="mt-1 text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
              Finance Tracker
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/add/pemasukan"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] border border-[#E9D8FD] text-[#1B264F] font-bold text-xs px-3.5 py-2.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Uang Bulanan</span>
            </Link>
            <Link
              to="/add/pengeluaran"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold text-xs px-3.5 py-2.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pengeluaran / Budget</span>
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bento-card p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-[#525D7A]">
              <span className="w-8 h-8 rounded-xl bg-[#D8F3DC] border-[1.5px] border-[#1B264F]/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-[#1B4332]" strokeWidth={2.2} />
              </span>
              <span>Total Uang Bulanan</span>
            </div>
            <p className="mt-3 text-2xl font-display font-extrabold text-[#1B264F] tabular-nums">
              {loading ? '...' : formatRupiah(summary.totalIncome)}
            </p>
            <p className="text-[11px] text-[#525D7A] mt-0.5 tabular-nums">
              {incomes.length} catatan pemasukan
            </p>
          </div>

          <div className="bento-card p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-[#525D7A]">
              <span className="w-8 h-8 rounded-xl bg-[#FFE5E5] border-[1.5px] border-[#1B264F]/10 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-[#9B2226]" strokeWidth={2.2} />
              </span>
              <span>Total Pengeluaran</span>
            </div>
            <p className="mt-3 text-2xl font-display font-extrabold text-[#1B264F] tabular-nums">
              {loading ? '...' : formatRupiah(summary.totalExpense)}
            </p>
            <p className="text-[11px] text-[#525D7A] mt-0.5 tabular-nums">
              {expenses.length} catatan pengeluaran
            </p>
          </div>

          <div className="rounded-3xl bg-[#1B264F] text-white border-2 border-[#1B264F] shadow-[0_6px_0_#0F1630] p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-white/80">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-[#C8B6FF]" strokeWidth={2.2} />
              </span>
              <span>Sisa Saldo</span>
            </div>
            <p
              className={`mt-3 text-2xl font-display font-extrabold tabular-nums ${
                summary.balance < 0 ? 'text-[#FFE5E5]' : 'text-white'
              }`}
            >
              {loading ? '...' : formatRupiah(summary.balance)}
            </p>
            <p className="text-[11px] text-white/70 mt-0.5">
              {summary.balance >= 0 ? 'Aman terkendali, pertahankan!' : 'Pengeluaran melebihi pemasukan'}
            </p>
          </div>
        </section>

        {/* Empty State */}
        {!loading && isEmpty && !activePlan ? (
          <section className="bg-white border border-[#E9D8FD] rounded-3xl p-8 sm:p-10 text-center shadow-sm">
            <div className="flex justify-center">
              <SaliMascot mood="empty" size="lg" />
            </div>
            <h2 className="mt-3 text-xl font-display font-extrabold text-[#1B264F]">
              Belum ada transaksi nih
            </h2>
            <p className="mt-1.5 text-sm text-[#1B264F]/65 max-w-md mx-auto">
              Mulai catat uang bulanan atau pengeluaran pertamamu, atau isi data contoh mahasiswa untuk langsung lihat tampilannya.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E9D8FD] hover:bg-[#C8B6FF] text-[#1B264F] font-bold text-sm px-5 py-3 transition-colors cursor-pointer disabled:opacity-60"
              >
                {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Isi Data Contoh Mahasiswa</span>
              </button>
              <Link
                to="/add/pemasukan"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold text-sm px-5 py-3 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Pemasukan</span>
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* 3 Donut Charts Overview */}
            <section
              aria-label="Visualisasi Grafik Lingkar Keuangan"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <FinanceDonutChart
                title="Balance"
                centerValue={summary.balance}
                centerLabel={summary.balance < 0 ? 'Defisit Saldo' : 'Total Saldo'}
                data={balanceChartData}
                emptyMessage="Belum ada data"
                badge={summary.balance < 0 ? 'Defisit' : undefined}
                badgeTone={summary.balance < 0 ? 'danger' : 'lavender'}
                centerValueTone={summary.balance < 0 ? 'danger' : 'default'}
                className="lg:col-span-2"
              />

              {/* Pro-gated Pemasukan Donut Chart */}
              <ProLockOverlay
                title="Grafik Sumber Pemasukan"
                description="Lihat pecahan lengkap pemasukan berdasarkan sumber dana secara visual."
                className="h-full"
              >
                <FinanceDonutChart
                  title="Pemasukan"
                  centerValue={summary.totalIncome}
                  centerLabel="Total Pemasukan"
                  data={incomeChartData}
                  emptyMessage="Belum ada data"
                  className="h-full"
                />
              </ProLockOverlay>

              {/* Pro-gated Pengeluaran Donut Chart */}
              <ProLockOverlay
                title="Grafik Kategori Pengeluaran"
                description="Pantau kategori pengeluaran terbesarmu lewat grafik lingkar interaktif."
                className="h-full"
              >
                <FinanceDonutChart
                  title="Pengeluaran"
                  centerValue={summary.totalExpense}
                  centerLabel="Total Pengeluaran"
                  data={expenseChartData}
                  emptyMessage="Belum ada data"
                  className="h-full"
                />
              </ProLockOverlay>
            </section>

            {/* Active Budget Plan Card */}
            {activePlan && (
              <section className="rounded-3xl bg-gradient-to-br from-[#F5F0FF] to-white border border-[#E9D8FD] p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#1B264F] text-white flex items-center justify-center shrink-0">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-display font-extrabold text-[#1B264F]">
                        Rencana Anggaran Aktif ({activePlan.period})
                      </h2>
                      <p className="text-xs text-[#1B264F]/65">
                        Total alokasi {formatRupiah(activePlan.totalAmount)} &middot;{' '}
                        {activePlan.allocations.length} kategori
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to="/add/pengeluaran"
                      className="text-xs font-bold text-[#7C3AED] hover:underline px-2 py-1"
                    >
                      Buat Ulang
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setDeletingTarget({
                          kind: 'plan',
                          id: activePlan.id,
                          label: `Rencana Anggaran ${activePlan.period}`,
                        })
                      }
                      className="p-2 rounded-xl text-[#1B264F]/50 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      aria-label="Hapus rencana anggaran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activePlan.allocations.map((alloc) => {
                    const actual = expenseByCategory[alloc.category] ?? 0
                    const pct =
                      alloc.amount > 0
                        ? Math.min(100, Math.round((actual / alloc.amount) * 100))
                        : 0
                    const overBudget = actual > alloc.amount
                    const meta = CATEGORY_META[alloc.category]

                    return (
                      <div
                        key={alloc.category}
                        className="bg-white border border-[#E9D8FD] rounded-2xl p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#1B264F] flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: meta.color }}
                            />
                            {alloc.category}
                          </span>
                          <span
                            className={`font-bold ${
                              overBudget ? 'text-rose-600' : 'text-[#1B264F]/60'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>

                        <div className="mt-2 h-2 w-full rounded-full bg-[#F5F0FF] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: overBudget ? '#E11D48' : meta.color,
                            }}
                          />
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#1B264F]/65">
                          <span>Terpakai: {formatRupiah(actual)}</span>
                          <span className="font-semibold">
                            Jatah: {formatRupiah(alloc.amount)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Expense Proportion Chart */}
            {categoryTotals.length > 0 && (
              <section className="bg-white border border-[#E9D8FD] rounded-3xl p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-base font-display font-extrabold text-[#1B264F]">
                    Proporsi Pengeluaran per Kategori
                  </h2>
                  <span className="text-xs font-bold text-[#1B264F]/60">
                    {formatRupiah(summary.totalExpense)}
                  </span>
                </div>

                {/* Stacked Bar */}
                <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#F5F0FF] mb-5">
                  {categoryTotals.map((item) => (
                    <div
                      key={item.category}
                      style={{
                        width: `${Math.max(item.percentage, 2)}%`,
                        backgroundColor: CATEGORY_META[item.category].color,
                      }}
                      title={`${item.category}: ${item.percentage}% (${formatRupiah(item.amount)})`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {categoryTotals.map((item) => {
                    const meta = CATEGORY_META[item.category]
                    return (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#1B264F] flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: meta.color }}
                            />
                            {item.category}
                          </span>
                          <span className="font-semibold text-[#1B264F]/75">
                            {formatRupiah(item.amount)}{' '}
                            <span className="text-[#1B264F]/50">({item.percentage}%)</span>
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#FAF7F2] overflow-hidden border border-[#F5F0FF]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${item.percentage}%`,
                              backgroundColor: meta.color,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Transactions List */}
            <section className="bg-white border border-[#E9D8FD] rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-display font-extrabold text-[#1B264F]">
                  Riwayat Transaksi
                </h2>

                {/* Filter Tabs */}
                <div className="inline-flex p-1 rounded-2xl bg-[#F5F0FF] border border-[#E9D8FD] self-start sm:self-auto">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'expense', label: 'Pengeluaran' },
                    { id: 'income', label: 'Pemasukan' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id as 'all' | 'expense' | 'income')
                        setCategoryFilter('ALL')
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        tab === item.id
                          ? 'bg-[#1B264F] text-white shadow-sm'
                          : 'text-[#1B264F]/70 hover:text-[#1B264F]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search & Category filter */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 text-[#1B264F]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari catatan, sumber dana, atau kategori..."
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 pl-10 pr-4 py-2.5 text-sm text-[#1B264F] placeholder:text-[#1B264F]/40 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter kategori"
                  className="rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm font-medium text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition cursor-pointer"
                >
                  <option value="ALL">Semua Kategori</option>
                  {filterOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* List */}
              {loading ? (
                <div className="py-10 text-center text-sm text-[#1B264F]/60">
                  Memuat transaksi...
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-[#1B264F]/70">
                    Tidak ada transaksi yang cocok dengan filter.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#F5F0FF]">
                  {filteredTransactions.map((item) => {
                    const isIncome = item.kind === 'income'
                    const badgeStyle = isIncome
                      ? `${SOURCE_META[item.data.source].bg} ${SOURCE_META[item.data.source].text}`
                      : `${CATEGORY_META[item.data.category].bg} ${CATEGORY_META[item.data.category].text}`

                    return (
                      <li
                        key={`${item.kind}-${item.id}`}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                              isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'
                            }`}
                          >
                            {isIncome ? (
                              <TrendingUp className="w-4.5 h-4.5" />
                            ) : (
                              <TrendingDown className="w-4.5 h-4.5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#1B264F] truncate">
                              {item.label}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badgeStyle}`}
                              >
                                {item.badge}
                              </span>
                              <span className="text-[11px] text-[#1B264F]/55">
                                {formatDateID(item.date)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <span
                            className={`text-sm font-display font-extrabold ${
                              isIncome ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {isIncome ? '+' : '-'} {formatRupiah(item.amount)}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                item.kind === 'income'
                                  ? openEditIncome(item.data)
                                  : openEditExpense(item.data)
                              }
                              aria-label="Edit transaksi"
                              className="p-2 rounded-xl text-[#1B264F]/55 hover:text-[#1B264F] hover:bg-[#F5F0FF] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeletingTarget({
                                  kind: item.kind,
                                  id: item.id,
                                  label: item.label,
                                })
                              }
                              aria-label="Hapus transaksi"
                              className="p-2 rounded-xl text-[#1B264F]/55 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </div>

      {/* Edit Transaction Modal */}
      {(editingIncome || editingExpense) && (
        <div
          className="fixed inset-0 z-50 bg-[#1B264F]/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-[#E9D8FD] rounded-3xl p-6 shadow-xl animate-pop-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                {editingIncome ? 'Edit Pemasukan' : 'Edit Pengeluaran'}
              </h2>
              <button
                type="button"
                onClick={closeEditModal}
                className="p-1.5 rounded-full text-[#1B264F]/60 hover:bg-[#F5F0FF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Nominal
                </label>
                <AmountInput
                  value={editAmount}
                  onChange={setEditAmount}
                  required
                />
              </div>

              {editingIncome ? (
                <div>
                  <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                    Sumber Dana
                  </label>
                  <select
                    value={editSource}
                    onChange={(e) => setEditSource(e.target.value as IncomeSource)}
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                  >
                    {INCOME_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ExpenseCategory)}
                    className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  {editingIncome ? 'Catatan' : 'Keterangan'}
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] font-bold py-3 text-sm transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold py-3 text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {savingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#1B264F]/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white border border-[#E9D8FD] rounded-3xl p-6 shadow-xl animate-pop-in text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <h2 className="mt-4 text-lg font-display font-extrabold text-[#1B264F]">
              Hapus catatan ini?
            </h2>
            <p className="mt-1.5 text-sm text-[#1B264F]/70">
              &ldquo;{deletingTarget.label}&rdquo; akan dihapus permanen dari catatanmu.
            </p>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingTarget(null)}
                className="flex-1 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] font-bold py-2.5 text-sm transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="flex-1 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
