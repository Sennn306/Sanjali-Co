export type IncomeSource = 'Orang Tua' | 'Beasiswa' | 'Part-time' | 'Lainnya'

export type ExpenseCategory =
  | 'Makan'
  | 'Kos & Utilitas'
  | 'Transport'
  | 'Kuliah'
  | 'Hiburan'
  | 'Tabungan'
  | 'Lainnya'

export type BudgetPeriod = 'Harian' | 'Mingguan' | 'Bulanan'

export interface Income {
  id: string
  amount: number
  source: IncomeSource
  date: string
  note: string
  createdAt: number
}

export interface Expense {
  id: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string
  createdAt: number
}

export interface Wishlist {
  id: string
  title: string
  targetAmount: number
  savedAmount: number
  targetDate?: string
  note: string
  createdAt: number
}

export interface BudgetAllocation {
  category: ExpenseCategory
  percentage: number
  amount: number
  dailyAmount: number
  weeklyAmount: number
}

export interface BudgetPlan {
  id: string
  totalAmount: number
  period: BudgetPeriod
  allocations: BudgetAllocation[]
  createdAt: number
}

export interface ThankYouState {
  type: 'income' | 'expense' | 'wishlist' | 'budget'
  title: string
  message: string
  highlight?: string
  trackerPath: '/cek/finance' | '/cek/wishlist'
  trackerLabel: string
}

export const INCOME_SOURCES: IncomeSource[] = [
  'Orang Tua',
  'Beasiswa',
  'Part-time',
  'Lainnya',
]

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Makan',
  'Kos & Utilitas',
  'Transport',
  'Kuliah',
  'Hiburan',
  'Tabungan',
  'Lainnya',
]

export const BUDGET_CATEGORIES: ExpenseCategory[] = [
  'Makan',
  'Kos & Utilitas',
  'Transport',
  'Kuliah',
  'Hiburan',
  'Tabungan',
]

export const BUDGET_PERIODS: BudgetPeriod[] = ['Harian', 'Mingguan', 'Bulanan']

export interface CategoryMeta {
  color: string
  bg: string
  text: string
  border: string
  description: string
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Makan: {
    color: '#7C3AED',
    bg: 'bg-[#F3E8FF]',
    text: 'text-[#6D28D9]',
    border: 'border-[#DDD6FE]',
    description: 'Warteg, masak sendiri, jajan',
  },
  'Kos & Utilitas': {
    color: '#1B264F',
    bg: 'bg-[#E9EEF8]',
    text: 'text-[#1B264F]',
    border: 'border-[#C5D1EC]',
    description: 'Sewa kos, listrik, air, WiFi',
  },
  Transport: {
    color: '#0D9488',
    bg: 'bg-[#E6F7F5]',
    text: 'text-[#0F766E]',
    border: 'border-[#B2E6DF]',
    description: 'Bensin, ojek online, transum',
  },
  Kuliah: {
    color: '#2563EB',
    bg: 'bg-[#E8F0FE]',
    text: 'text-[#1D4ED8]',
    border: 'border-[#BFD5FB]',
    description: 'Print, buku, kuota, praktikum',
  },
  Hiburan: {
    color: '#DB2777',
    bg: 'bg-[#FCE7F3]',
    text: 'text-[#BE185D]',
    border: 'border-[#FBCFE8]',
    description: 'Nongkrong, streaming, hobi',
  },
  Tabungan: {
    color: '#059669',
    bg: 'bg-[#E6F7EF]',
    text: 'text-[#047857]',
    border: 'border-[#B7EBD4]',
    description: 'Dana darurat & wishlist',
  },
  Lainnya: {
    color: '#64748B',
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#475569]',
    border: 'border-[#CBD5E1]',
    description: 'Kebutuhan tak terduga',
  },
}

export const SOURCE_META: Record<IncomeSource, { bg: string; text: string }> = {
  'Orang Tua': { bg: 'bg-[#E9D8FD]', text: 'text-[#1B264F]' },
  Beasiswa: { bg: 'bg-[#E6F7EF]', text: 'text-[#047857]' },
  'Part-time': { bg: 'bg-[#E8F0FE]', text: 'text-[#1D4ED8]' },
  Lainnya: { bg: 'bg-[#F1F5F9]', text: 'text-[#475569]' },
}
